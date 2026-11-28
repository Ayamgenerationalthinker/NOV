import { NextResponse } from 'next/server';
import { RBACService } from '@/services/auth/rbac.service';
import { refreshCatalog } from '@/lib/catalog-cache';
import { ProductService, ProductValidationError } from '@/services/product/product.service';

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await RBACService.requireAdmin();
  if ('error' in auth) return auth.error;

  try {
    const { id } = await params;
    const body = await request.json();

    if (typeof body.isPublished !== 'boolean') {
      return NextResponse.json({ error: 'Field "isPublished" must be a boolean' }, { status: 400 });
    }

    const updated = await ProductService.togglePublish(id, body.isPublished, auth.session.userId);
    refreshCatalog();
    return NextResponse.json({
      product: updated,
      message: body.isPublished ? 'Product published' : 'Product unpublished',
    });
  } catch (error) {
    if (error instanceof ProductValidationError) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    console.error('Admin toggle publish error:', error);
    return NextResponse.json({ error: 'Failed to update publication status' }, { status: 500 });
  }
}
