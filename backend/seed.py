import database, models, auth

# Ensure tables are created
models.Base.metadata.create_all(bind=database.engine)

ALLOWED_REGIONS = ("Upper East", "North East")

# Official towns & municipalities in Upper East and North East Regions only
NORTHERN_CITIES = [
    # Upper East Region
    {"name": "Bolgatanga", "region": "Upper East"},
    {"name": "Navrongo", "region": "Upper East"},
    {"name": "Bawku", "region": "Upper East"},
    {"name": "Zebilla", "region": "Upper East"},
    {"name": "Sandema", "region": "Upper East"},
    {"name": "Bongo", "region": "Upper East"},
    {"name": "Tongo", "region": "Upper East"},
    {"name": "Paga", "region": "Upper East"},
    {"name": "Garu", "region": "Upper East"},
    {"name": "Tempane", "region": "Upper East"},
    {"name": "Pusiga", "region": "Upper East"},
    {"name": "Binduri", "region": "Upper East"},
    {"name": "Fumbisi", "region": "Upper East"},
    {"name": "Chiana", "region": "Upper East"},
    {"name": "Nangodi", "region": "Upper East"},
    # North East Region
    {"name": "Nalerigu", "region": "North East"},
    {"name": "Gambaga", "region": "North East"},
    {"name": "Walewale", "region": "North East"},
    {"name": "Wulugu", "region": "North East"},
    {"name": "Kpasenkpe", "region": "North East"},
    {"name": "Chereponi", "region": "North East"},
    {"name": "Bunkpurugu", "region": "North East"},
    {"name": "Langbinsi", "region": "North East"},
    {"name": "Yunyoo", "region": "North East"},
    {"name": "Nakpanduri", "region": "North East"},
    {"name": "Gbintiri", "region": "North East"},
]

SAMPLE_PROPERTIES = [
    {
        "title": "Executive 4-Bedroom Villa",
        "city_name": "Bolgatanga",
        "area": "SSNIT Estates / Bukere",
        "description": "A serene 4-bedroom executive villa in Bolgatanga with spacious compound, borehole water supply, tiled floors, and secure walled perimeter.",
        "price": 1250000.0,
        "type": "Buy",
        "bedrooms": 4,
        "bathrooms": 4,
        "area_sqft": 3200,
        "category": "House",
        "image": "/static/accra_villa.jpg",
    },
    {
        "title": "Modern 3-Bedroom Duplex",
        "city_name": "Navrongo",
        "area": "Vea Road / Town Center",
        "description": "Well-finished 3-bedroom residence close to CKT-UTAS and Navrongo town center. Features modern kitchen fittings, shaded veranda, and ample parking.",
        "price": 680000.0,
        "type": "Buy",
        "bedrooms": 3,
        "bathrooms": 3,
        "area_sqft": 2400,
        "category": "House",
        "image": "/static/kumasi_villa.jpg",
    },
    {
        "title": "Contemporary Family Residence",
        "city_name": "Walewale",
        "area": "Bolga-Tamale Highway",
        "description": "Spacious 5-bedroom family home in Walewale with easy highway access, solar-ready wiring, guest quarters, and secure fenced courtyard.",
        "price": 850000.0,
        "type": "Buy",
        "bedrooms": 5,
        "bathrooms": 4,
        "area_sqft": 3600,
        "category": "House",
        "image": "/static/tamale_mansion.jpg",
    },
    {
        "title": "Spacious 3-Bedroom Townhouse",
        "city_name": "Nalerigu",
        "area": "Baptist Medical Area",
        "description": "Comfortable 3-bedroom rental townhouse in Nalerigu near key amenities. Includes built-in wardrobes, security gate, and peaceful neighborhood.",
        "price": 2200.0,
        "type": "Rent",
        "bedrooms": 3,
        "bathrooms": 2,
        "area_sqft": 1800,
        "category": "House",
        "image": "/static/wa_townhouse.jpg",
    },
]


def sync_allowed_regions(db=None):
    """Ensure DB contains ONLY Upper East & North East cities and sample properties."""
    own_session = db is None
    if own_session:
        db = database.SessionLocal()
    try:
        # 1. Ensure all Upper East & North East cities exist
        for city_data in NORTHERN_CITIES:
            existing = db.query(models.City).filter(models.City.name == city_data["name"]).first()
            if not existing:
                db.add(models.City(name=city_data["name"], region=city_data["region"]))
            elif existing.region != city_data["region"]:
                existing.region = city_data["region"]
        db.commit()

        # 2. Remove cities and demo listings outside Upper East & North East
        disallowed_cities = (
            db.query(models.City)
            .filter(~models.City.region.in_(ALLOWED_REGIONS))
            .all()
        )
        disallowed_ids = [c.id for c in disallowed_cities]

        if disallowed_ids:
            # Clear user preferred_city_id pointing to removed regions
            db.query(models.User).filter(
                models.User.preferred_city_id.in_(disallowed_ids)
            ).update({models.User.preferred_city_id: None}, synchronize_session=False)

            # Remove demo properties in disallowed regions (along with their images)
            old_demo_props = (
                db.query(models.Property)
                .filter(
                    models.Property.city_id.in_(disallowed_ids),
                    models.Property.is_demo == 1,
                )
                .all()
            )
            for prop in old_demo_props:
                db.query(models.PropertyImage).filter(
                    models.PropertyImage.property_id == prop.id
                ).delete(synchronize_session=False)
                db.delete(prop)
            db.commit()

            # Delete disallowed cities that no longer have any properties
            for c in disallowed_cities:
                remaining_props = (
                    db.query(models.Property)
                    .filter(models.Property.city_id == c.id)
                    .count()
                )
                if remaining_props == 0:
                    db.delete(c)
            db.commit()

        # 3. Ensure sample demo properties exist inside allowed regions
        allowed_city_ids = [
            c.id
            for c in db.query(models.City)
            .filter(models.City.region.in_(ALLOWED_REGIONS))
            .all()
        ]
        existing_allowed_demos = (
            db.query(models.Property)
            .filter(
                models.Property.city_id.in_(allowed_city_ids),
                models.Property.is_demo == 1,
            )
            .count()
            if allowed_city_ids
            else 0
        )

        if existing_allowed_demos == 0:
            admin_user = (
                db.query(models.User)
                .filter(models.User.role == "Admin")
                .first()
                or db.query(models.User).first()
            )
            owner_id = admin_user.id if admin_user else None
            if owner_id:
                for p_data in SAMPLE_PROPERTIES:
                    city = (
                        db.query(models.City)
                        .filter(models.City.name == p_data["city_name"])
                        .first()
                    )
                    if city:
                        prop = models.Property(
                            title=p_data["title"],
                            description=p_data["description"],
                            price=p_data["price"],
                            type=p_data["type"],
                            bedrooms=p_data["bedrooms"],
                            bathrooms=p_data["bathrooms"],
                            area_sqft=p_data["area_sqft"],
                            city_id=city.id,
                            area=p_data.get("area", ""),
                            user_id=owner_id,
                            category=p_data["category"],
                            is_demo=1,
                        )
                        db.add(prop)
                        db.commit()
                        db.refresh(prop)

                        db.add(
                            models.PropertyImage(
                                property_id=prop.id,
                                image_url=p_data["image"],
                            )
                        )
                        db.commit()
    finally:
        if own_session:
            db.close()


def seed_db():
    db = database.SessionLocal()
    try:
        mock_users = [
            {"email": "azundowphilemon@gmail.com", "name": "Philemon Admin", "role": "Admin", "mobile": "0240000000"},
            {"email": "agent@falibari.com", "name": "Kwame Agent", "role": "Agent", "mobile": "0240000001"},
            {"email": "builder@falibari.com", "name": "Kofi Builder", "role": "Builder", "mobile": "0240000002"},
            {"email": "owner@falibari.com", "name": "Ama Owner", "role": "Buyer/Owner/Tenant", "mobile": "0240000003"},
        ]

        for u_data in mock_users:
            user = db.query(models.User).filter(models.User.email == u_data["email"]).first()
            if not user:
                user = models.User(
                    email=u_data["email"],
                    hashed_password=auth.get_password_hash("password123"),
                    full_name=u_data["name"],
                    role=u_data["role"],
                    mobile=u_data["mobile"],
                    is_active=1,
                )
                db.add(user)
                db.commit()
                db.refresh(user)

        sync_allowed_regions(db)
        print("Database seeded for Rentmaaland Bolga (Upper East & North East Regions).")
    finally:
        db.close()


if __name__ == "__main__":
    seed_db()
