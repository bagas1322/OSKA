import { NextResponse } from "next/server";
import { mkdir, writeFile } from "fs/promises";
import path from "path";
import { auth } from "@/lib/auth";

const ALLOWED_TYPES: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
};

const MAX_BYTES = 5 * 1024 * 1024;
const BUCKET_NAME = "aetheria-media";

async function uploadToSupabaseStorage(
  objectPath: string,
  buffer: Buffer,
  contentType: string
): Promise<{ url: string | null; error?: string }> {
  const baseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/, "");
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!baseUrl || !serviceKey) return { url: null };

  const headers = {
    Authorization: `Bearer ${serviceKey}`,
    apikey: serviceKey,
  };

  await fetch(`${baseUrl}/storage/v1/bucket`, {
    method: "POST",
    headers: { ...headers, "Content-Type": "application/json" },
    body: JSON.stringify({ id: BUCKET_NAME, name: BUCKET_NAME, public: true }),
  }).catch(() => {});

  const uploadRes = await fetch(
    `${baseUrl}/storage/v1/object/${BUCKET_NAME}/${objectPath}`,
    {
      method: "POST",
      headers: {
        ...headers,
        "Content-Type": contentType,
        "x-upsert": "true",
      },
      body: new Uint8Array(buffer),
    }
  );

  if (!uploadRes.ok) {
    const detail = await uploadRes.text().catch(() => "");
    return {
      url: null,
      error: `Supabase Storage menolak unggahan (HTTP ${uploadRes.status}). ${detail.slice(0, 120)}`,
    };
  }

  return {
    url: `${baseUrl}/storage/v1/object/public/${BUCKET_NAME}/${objectPath}`,
  };
}

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Autentikasi diperlukan." }, { status: 401 });
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ error: "Unggahan file tidak valid." }, { status: 400 });
  }

  const file = formData.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Pilih file gambar terlebih dahulu." }, { status: 400 });
  }

  const ext = ALLOWED_TYPES[file.type];
  if (!ext) {
    return NextResponse.json(
      { error: "Format gambar harus JPG, PNG, atau WEBP." },
      { status: 400 }
    );
  }

  if (file.size > MAX_BYTES) {
    return NextResponse.json(
      { error: "Ukuran gambar maksimal 5 MB." },
      { status: 400 }
    );
  }

  const roleFolder = session.user.role.toLowerCase();
  const safeBase =
    file.name
      .replace(/\.[^.]+$/, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 40) || "pengurus";

  const filename = `${Date.now()}-${safeBase}${ext}`;
  const buffer = Buffer.from(await file.arrayBuffer());

  const hasSupabase = Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY
  );

  if (hasSupabase) {
    const result = await uploadToSupabaseStorage(
      `${roleFolder}/${filename}`,
      buffer,
      file.type
    );
    if (result.url) {
      return NextResponse.json({ url: result.url, storage: "supabase" }, { status: 201 });
    }
    return NextResponse.json(
      { error: result.error ?? "Gagal mengunggah foto ke Supabase Storage." },
      { status: 502 }
    );
  }

  try {
    const targetDir = path.join(process.cwd(), "public", "uploads", roleFolder);
    await mkdir(targetDir, { recursive: true });
    await writeFile(path.join(targetDir, filename), buffer);
    return NextResponse.json(
      { url: `/uploads/${roleFolder}/${filename}`, storage: "local" },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      {
        error:
          "Penyimpanan file lokal tidak tersedia di server. Pastikan NEXT_PUBLIC_SUPABASE_URL dan SUPABASE_SERVICE_ROLE_KEY sudah diisi di Environment Variables.",
      },
      { status: 500 }
    );
  }
}
