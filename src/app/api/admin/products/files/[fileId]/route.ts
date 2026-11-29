import { NextRequest, NextResponse } from 'next/server';
import { RBACService } from '@/services/auth/rbac.service';
import { refreshCatalog } from '@/lib/catalog-cache';
import { ProductFileService } from '@/services/file/product-file.service';
import { publicErrorMessage } from '@/lib/public-error';

export const dynamic = 'force-dynamic';

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ fileId: string }> }
) {
  const auth = await RBACService.requireAdmin();
  if ('error' in auth) return auth.error;

  try {
    const { fileId } = await params;
    await ProductFileService.removeProductFile(fileId, auth.session.userId);
    refreshCatalog();
    return NextResponse.json({ message: 'File deleted successfully.' });
  } catch (error) {
    console.error('Failed to delete product file:', error);
    return NextResponse.json(
      { error: publicErrorMessage(error, 'Failed to delete product file.') },
      { status: 500 }
    );
  }
}
