import { NextRequest, NextResponse } from 'next/server';
import { getOrCreateDriveFolder, uploadToDrive } from '@/utils/google-drive';

export async function POST(request: NextRequest) {
  if (request.cookies.get('isAdminLoggedIn')?.value !== 'true') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const form = await request.formData();
    const file = form.get('file');
    if (!(file instanceof File)) {
      return NextResponse.json({ error: 'Image file is required' }, { status: 400 });
    }
    if (!file.type.startsWith('image/')) {
      return NextResponse.json({ error: 'Only image files are allowed' }, { status: 400 });
    }
    if (file.size > 15 * 1024 * 1024) {
      return NextResponse.json({ error: 'Image must be smaller than 15 MB before compression' }, { status: 400 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const articleFolder = await getOrCreateDriveFolder('Article Images');

    const safeBase = (file.name.replace(/\.[^.]+$/, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'article-image');
    const fileName = `${safeBase}-${Date.now()}.webp`;

    const uploaded = await uploadToDrive(buffer, fileName, 'Article Images', file.type);

    return NextResponse.json({
      data: {
        url: uploaded.download_link,
        web_view_link: uploaded.web_view_link,
        file_id: uploaded.file_id,
        file_name: uploaded.file_name,
        folder_id: articleFolder,
      },
    }, { status: 201 });
  } catch (error: any) {
    console.error('Article image upload failed:', error);
    return NextResponse.json({ error: error?.message || 'Failed to upload article image' }, { status: 500 });
  }
}
