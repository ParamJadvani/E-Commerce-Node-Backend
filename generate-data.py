import json, random
from datetime import datetime, timedelta

def gen_img(seed, w=640, h=480):
    return {"url": f"https://picsum.photos/seed/{seed}/{w}/{h}", "altText": f"Product image {seed}"}

def gen_avatar(seed):
    return f"https://dummyjson.com/image/128x128/avatars/{seed}"

brands = ["Mantu","Ocean Crate","CottonBliss","UrbanWear"]
colors = ["Black","Pink","Red","White","Blue"]
sizes = ["s","m","l","xl"]

products = []
for i in range(1, 101):
    brand = random.choice(brands)
    price = round(random.uniform(499,1999),2)
    mrp = price + random.randint(200,800)
    discount = round((1 - price/mrp)*100)
    specs = [
        {"key": "Model", "value": f"SKU{str(i).zfill(4)}"},
        {"key": "Weight", "value": f"{random.randint(400,800)} g"},
        {"key": "Material", "value": "100% Cotton"}
    ]
    reviews = []
    for j in range(2):
        uid = (i*2+j) % 50
        reviews.append({
            "user": f"User {i}_{j}",
            "image": gen_avatar(uid),
            "comment": "Love this shirt! Very comfy and stylish.",
            "rating": random.randint(3,5)
        })
    product = {
        "name": f"{brand} Women's T‑Shirt {i}",
        "description": f"Comfortable {brand} cotton t-shirt in modern fit.",
        "sku": f"SKU{str(i).zfill(4)}",
        "price": price, "mrp": mrp, "discountPercent": discount,
        "stock": random.randint(10,100), "isInStock": True,
        "category": "Clothing", "subcategory": "T-Shirts", "brand": brand,
        "sizes": sizes, "colors": random.sample(colors, 4),
        "images": [gen_img(f"{i}-{j}") for j in range(1,4)],
        "specifications": specs,
        "vendor": {
            "name": "Ocean Crate",
            "image": gen_avatar(i),
            "products": random.randint(300,1000),
            "sales": random.randint(1000,10000),
            "phone": "+00 987654321",
            "email": "vendor@example.com",
            "address": "2548 Broaddus Maple Court, Madisonville KY",
            "about": "Premium-quality, fashionable and sustainable clothing."
        },
        "ratings": {"average": round(random.uniform(3.5,5),1), "count": random.randint(100,1000)},
        "reviews": reviews,
        "tags": ["T-Shirt","Women","Casual","Cotton"],
        "isActive": True, "featured": random.choice([True, False]),
        "dealEndsAt": (datetime.now() + timedelta(days=random.randint(1,60))).isoformat(),
        "liveVisitors": random.randint(5,100),
        "createdAt": datetime.now().isoformat(),
        "updatedAt": datetime.now().isoformat()
    }
    products.append(product)

with open("dummy_products.json", "w") as f:
    json.dump(products, f, indent=2)

print("✅ Generated dummy_products.json with valid image URLs")
