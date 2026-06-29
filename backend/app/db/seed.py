import asyncio
import logging
from sqlalchemy.ext.asyncio import AsyncSession

from app.core import security
from app.core.database import SessionLocal, engine, Base
from app.models.tenant import Tenant
from app.models.user import User

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("seed-script")


async def seed_data():
    logger.info("Starting database seeding...")
    
    # Ensure tables exist
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
        
    async with SessionLocal() as db:
        # Check if seed tenant already exists
        from sqlalchemy import select
        result = await db.execute(select(Tenant).where(Tenant.slug == "waremind-demo"))
        tenant = result.scalar_one_or_none()
        
        if not tenant:
            logger.info("Creating demo tenant...")
            tenant = Tenant(
                name="WareMind Demo Logistics",
                slug="waremind-demo",
                status="active"
            )
            db.add(tenant)
            await db.flush()
            
        users_to_seed = [
            {
                "email": "owner@waremind.io",
                "first_name": "Oliver",
                "last_name": "Owner",
                "role": "owner",
                "password": "ownerpassword123"
            },
            {
                "email": "admin@waremind.io",
                "first_name": "Alice",
                "last_name": "Admin",
                "role": "admin",
                "password": "adminpassword123"
            },
            {
                "email": "manager@waremind.io",
                "first_name": "Max",
                "last_name": "Manager",
                "role": "manager",
                "password": "managerpassword123"
            },
            {
                "email": "operator@waremind.io",
                "first_name": "Oscar",
                "last_name": "Operator",
                "role": "operator",
                "password": "operatorpassword123"
            },
            {
                "email": "viewer@waremind.io",
                "first_name": "Valerie",
                "last_name": "Viewer",
                "role": "viewer",
                "password": "viewerpassword123"
            }
        ]
        
        for user_data in users_to_seed:
            res_user = await db.execute(select(User).where(User.email == user_data["email"]))
            existing_user = res_user.scalar_one_or_none()
            
            if not existing_user:
                logger.info(f"Seeding user: {user_data['email']} ({user_data['role']})")
                hashed = security.get_password_hash(user_data["password"])
                user_obj = User(
                    tenant_id=tenant.id,
                    email=user_data["email"],
                    hashed_password=hashed,
                    first_name=user_data["first_name"],
                    last_name=user_data["last_name"],
                    role=user_data["role"],
                    status="active"
                )
                db.add(user_obj)

        # Seed Categories
        categories_to_seed = [
            {"name": "Electronics", "description": "Microchips, screens, computing hardware"},
            {"name": "Industrial Liquids", "description": "Chemical resins, solvents, lubricants"},
            {"name": "Finished Apparel", "description": "Textiles, clothes, safety garments"},
        ]
        
        seeded_categories = {}
        for cat_data in categories_to_seed:
            from app.models.category import Category
            res_cat = await db.execute(
                select(Category)
                .where(Category.tenant_id == tenant.id)
                .where(Category.name == cat_data["name"])
            )
            existing_cat = res_cat.scalar_one_or_none()
            if not existing_cat:
                logger.info(f"Seeding category: {cat_data['name']}")
                cat_obj = Category(
                    tenant_id=tenant.id,
                    name=cat_data["name"],
                    description=cat_data["description"]
                )
                db.add(cat_obj)
                await db.flush()
                seeded_categories[cat_data["name"]] = cat_obj
            else:
                seeded_categories[cat_data["name"]] = existing_cat

        # Seed Shelves
        shelves_to_seed = [
            {"zone": "Zone A", "row_label": "Row 1", "shelf_number": 1, "max_capacity": 120},
            {"zone": "Zone A", "row_label": "Row 1", "shelf_number": 2, "max_capacity": 120},
            {"zone": "Zone A", "row_label": "Row 2", "shelf_number": 1, "max_capacity": 150},
            {"zone": "Zone B", "row_label": "Row 1", "shelf_number": 1, "max_capacity": 80},
            {"zone": "Zone B", "row_label": "Row 2", "shelf_number": 1, "max_capacity": 100},
            {"zone": "Zone C", "row_label": "Row 1", "shelf_number": 1, "max_capacity": 200},
        ]
        
        seeded_shelves = []
        for shelf_data in shelves_to_seed:
            from app.models.shelf import Shelf
            res_sh = await db.execute(
                select(Shelf)
                .where(Shelf.tenant_id == tenant.id)
                .where(Shelf.zone == shelf_data["zone"])
                .where(Shelf.row_label == shelf_data["row_label"])
                .where(Shelf.shelf_number == shelf_data["shelf_number"])
            )
            existing_sh = res_sh.scalar_one_or_none()
            if not existing_sh:
                logger.info(f"Seeding shelf: {shelf_data['zone']} - {shelf_data['row_label']} - {shelf_data['shelf_number']}")
                sh_obj = Shelf(
                    tenant_id=tenant.id,
                    zone=shelf_data["zone"],
                    row_label=shelf_data["row_label"],
                    shelf_number=shelf_data["shelf_number"],
                    max_capacity=shelf_data["max_capacity"]
                )
                db.add(sh_obj)
                await db.flush()
                seeded_shelves.append(sh_obj)
            else:
                seeded_shelves.append(existing_sh)

        # Seed Products
        products_to_seed = [
            {
                "sku": "SKU-ELE-09",
                "name": "Warehouse IoT Gateway",
                "description": "Enterprise edge node for telemetry scanning.",
                "price": 249.99,
                "quantity": 18,
                "min_stock_level": 5,
                "category_name": "Electronics",
                "shelf_index": 0
            },
            {
                "sku": "SKU-ELE-23",
                "name": "Barcode Scanner Pro",
                "description": "IP67 rated handheld scanner.",
                "price": 129.50,
                "quantity": 4,
                "min_stock_level": 10,
                "category_name": "Electronics",
                "shelf_index": 1
            },
            {
                "sku": "SKU-CHM-01",
                "name": "Epoxy Resin Hardener",
                "description": "Industrial solvent for shelf coatings.",
                "price": 45.00,
                "quantity": 60,
                "min_stock_level": 20,
                "category_name": "Industrial Liquids",
                "shelf_index": 3
            },
            {
                "sku": "SKU-CHM-45",
                "name": "Silicone Lubricant Spray",
                "description": "Track maintenance spray canisters.",
                "price": 12.99,
                "quantity": 78,
                "min_stock_level": 15,
                "category_name": "Industrial Liquids",
                "shelf_index": 4
            },
            {
                "sku": "SKU-TEX-12",
                "name": "Hi-Vis Safety Vest",
                "description": "Neon reflective nylon vest, size XL.",
                "price": 18.00,
                "quantity": 115,
                "min_stock_level": 30,
                "category_name": "Finished Apparel",
                "shelf_index": 5
            }
        ]

        for prod_data in products_to_seed:
            from app.models.product import Product
            res_p = await db.execute(
                select(Product)
                .where(Product.tenant_id == tenant.id)
                .where(Product.sku == prod_data["sku"])
            )
            existing_p = res_p.scalar_one_or_none()
            if not existing_p:
                logger.info(f"Seeding product: {prod_data['sku']}")
                cat = seeded_categories[prod_data["category_name"]]
                sh = seeded_shelves[prod_data["shelf_index"]]
                prod_obj = Product(
                    tenant_id=tenant.id,
                    sku=prod_data["sku"],
                    name=prod_data["name"],
                    description=prod_data["description"],
                    price=prod_data["price"],
                    quantity=prod_data["quantity"],
                    min_stock_level=prod_data["min_stock_level"],
                    category_id=cat.id,
                    shelf_id=sh.id
                )
                db.add(prod_obj)
                
        await db.commit()
        logger.info("Database seeding completed successfully.")


if __name__ == "__main__":
    asyncio.run(seed_data())
