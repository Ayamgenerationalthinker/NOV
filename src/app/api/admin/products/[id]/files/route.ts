import { NextRequest, NextResponse } from 'next/server';
import { RBACService } from '@/services/auth/rbac.service';
import { refreshCatalog } from '@/lib/catalog-cache';
import { ProductFileService } from '@/services/file/product-file.service';
import { publicErrorMessage } from '@/lib/public-error';

export const dynamic = 'force-dynamic';

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await RBACService.requireAdmin();
  if ('error' in auth) return auth.error;

  try {
    const { id } = await params;
    const files = await ProductFileService.getProductFiles(id);
    return NextResponse.json({ files });
  } catch (error) {
    console.error('Failed to get product files:', error);
    return NextResponse.json({ error: 'Failed to retrieve product files.' }, { status: 500 });
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await RBACService.requireAdmin();
  if ('error' in auth) return auth.error;

  try {
    const { id } = await params;

    // Large files: the browser uploaded straight to storage; just record it.
    if (request.headers.get('content-type')?.includes('application/json')) {
      const body = await request.json();
      if (typeof body.fileKey !== 'string' || typeof body.fileName !== 'string') {
        return NextResponse.json({ error: 'fileKey and fileName are required.' }, { status: 400 });
      }
      const registered = await ProductFileService.registerUploadedFile({
        productId: id,
        fileKey: body.fileKey,
        fileName: body.fileName,
        adminUserId: auth.session.userId,
      });
      refreshCatalog();
      return NextResponse.json({ file: registered, message: 'File attached.' }, { status: 201 });
    }

    const formData = await request.formData();

    const file = formData.get('file') as File | null;
    const versionNumber = (formData.get('versionNumber') as string) || '1.0.0';
    const isPrimary = formData.get('isPrimary') === 'true';
    const maxDownloadsStr = formData.get('maxDownloads') as string | null;
    const maxDownloads = maxDownloadsStr ? parseInt(maxDownloadsStr, 10) : undefined;

    if (!file) {
      return NextResponse.json({ error: 'No file provided.' }, { status: 400 });
    }

    const arrayBuffer = await file.arrayBuffer();
    const fileBuffer = Buffer.from(arrayBuffer);

    const attached = await ProductFileService.attachFileToProduct({
      productId: id,
      fileName: file.name,
      fileBuffer,
      mimeType: file.type || 'application/octet-stream',
      versionNumber,
      isPrimary,
      maxDownloads,
      adminUserId: auth.session.userId,
    });

    refreshCatalog();
    return NextResponse.json({ file: attached, message: 'File uploaded and attached successfully.' }, { status: 201 });
  } catch (error) {
    console.error('File upload error:', error);
    return NextResponse.json(
      { error: publicErrorMessage(error, 'Failed to attach product file.') },
      { status: 500 }
    );
  }
}
