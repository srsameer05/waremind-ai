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
                
        await db.commit()
        logger.info("Database seeding completed successfully.")


if __name__ == "__main__":
    asyncio.run(seed_data())
