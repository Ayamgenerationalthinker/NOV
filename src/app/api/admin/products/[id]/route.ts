import { refreshCatalog } from '@/lib/catalog-cache';
import { NextResponse } from 'next/server';
import { RBACService } from '@/services/auth/rbac.service';
import { ProductService, ProductValidationError } from '@/services/product/product.service';
import { productUpdateSchema } from '@/lib/validators/product';

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await RBACService.requireAdmin();
  if ('error' in auth) return auth.error;

  const { id } = await params;
  const product = await ProductService.getProductById(id);
  if (!product) {
    return NextResponse.json({ error: 'Product not found' }, { status: 404 });
  }
  return NextResponse.json({ product });
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await RBACService.requireAdmin();
  if ('error' in auth) return auth.error;

  try {
    const { id } = await params;
    const body = await request.json();
    const parsed = productUpdateSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const updated = await ProductService.updateProduct(id, parsed.data, auth.session.userId);
    refreshCatalog();
    return NextResponse.json({ product: updated, message: 'Product updated successfully' });
  } catch (error) {
    if (error instanceof ProductValidationError) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    console.error('Admin product update error:', error);
    return NextResponse.json({ error: 'Failed to update product' }, { status: 500 });
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await RBACService.requireAdmin();
  if ('error' in auth) return auth.error;

  try {
    const { id } = await params;
    await ProductService.deleteProduct(id, auth.session.userId);
    refreshCatalog();
    return NextResponse.json({ message: 'Product deleted successfully' });
  } catch (error) {
    if (error instanceof ProductValidationError) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    console.error('Admin product delete error:', error);
    return NextResponse.json({ error: 'Failed to delete product' }, { status: 500 });
  }
}
