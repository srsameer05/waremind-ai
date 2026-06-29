from typing import List
import uuid
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.schemas.inventory import (
    CategoryCreate,
    CategoryResponse,
    ProductCreate,
    ProductUpdate,
    ProductResponse,
)
from app.repositories.category import category_repo
from app.repositories.product import product_repo
from app.repositories.shelf import shelf_repo
from app.api.deps import get_current_active_user, RoleChecker
from app.models.user import User

router = APIRouter()


# Category Endpoints
@router.get("/categories", response_model=List[CategoryResponse])
async def list_categories(
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """List all product categories for the active tenant."""
    return await category_repo.get_by_tenant(db, tenant_id=current_user.tenant_id)


@router.post(
    "/categories",
    response_model=CategoryResponse,
    status_code=status.HTTP_201_CREATED,
    dependencies=[Depends(RoleChecker(["owner", "admin", "manager"]))],
)
async def create_category(
    category_in: CategoryCreate,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Create a new product category (RBAC: Manager+)."""
    # Check if category name already exists
    existing = await category_repo.get_by_name(
        db, tenant_id=current_user.tenant_id, name=category_in.name
    )
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Category already exists",
        )
        
    category_data = {
        "tenant_id": current_user.tenant_id,
        "name": category_in.name,
        "description": category_in.description,
    }
    return await category_repo.create(db, obj_in=category_data)


# Product Endpoints
@router.get("/", response_model=List[ProductResponse])
async def list_products(
    skip: int = 0,
    limit: int = 100,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """List all inventory products for the active tenant."""
    return await product_repo.get_by_tenant(
        db, tenant_id=current_user.tenant_id, skip=skip, limit=limit
    )


@router.get("/low-stock", response_model=List[ProductResponse])
async def get_low_stock_products(
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Fetch all products currently below the minimum stock threshold."""
    return await product_repo.get_low_stock(db, tenant_id=current_user.tenant_id)


@router.post(
    "/",
    response_model=ProductResponse,
    status_code=status.HTTP_201_CREATED,
    dependencies=[Depends(RoleChecker(["owner", "admin", "manager"]))],
)
async def create_product(
    product_in: ProductCreate,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Create a new WMS product record (RBAC: Manager+)."""
    # Check if SKU is already registered
    existing = await product_repo.get_by_sku(
        db, tenant_id=current_user.tenant_id, sku=product_in.sku
    )
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Product with SKU '{product_in.sku}' already exists",
        )

    # Validate category exists
    cat = await category_repo.get(db, product_in.category_id)
    if not cat or cat.tenant_id != current_user.tenant_id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Category not found",
        )

    # Validate shelf exists if provided
    if product_in.shelf_id:
        shf = await shelf_repo.get(db, product_in.shelf_id)
        if not shf or shf.tenant_id != current_user.tenant_id:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Shelf not found",
            )

    product_data = {
        "tenant_id": current_user.tenant_id,
        "sku": product_in.sku,
        "name": product_in.name,
        "description": product_in.description,
        "price": product_in.price,
        "quantity": product_in.quantity,
        "min_stock_level": product_in.min_stock_level,
        "category_id": product_in.category_id,
        "shelf_id": product_in.shelf_id,
    }
    
    return await product_repo.create(db, obj_in=product_data)


@router.put(
    "/{id}",
    response_model=ProductResponse,
    dependencies=[Depends(RoleChecker(["owner", "admin", "manager", "operator"]))],
)
async def update_product(
    id: uuid.UUID,
    product_in: ProductUpdate,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Update stock quantity, pricing, or details (RBAC: Operator+)."""
    product = await product_repo.get(db, id)
    if not product or product.tenant_id != current_user.tenant_id:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Product not found"
        )

    # Validate shelf exists if updating shelf_id
    if product_in.shelf_id:
        shf = await shelf_repo.get(db, product_in.shelf_id)
        if not shf or shf.tenant_id != current_user.tenant_id:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Shelf not found",
            )

    return await product_repo.update(db, db_obj=product, obj_in=product_in)
