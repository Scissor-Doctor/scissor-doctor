"""Import a Naver Smart Store product CSV without publishing internal seller fields."""
import csv
import json
import sys
from datetime import date
from pathlib import Path
from urllib.parse import urlsplit

source = Path(sys.argv[1])
target = Path(__file__).resolve().parents[1] / 'app/data/products.json'
rows = list(csv.DictReader(source.open(encoding='utf-8-sig', newline='')))
products = []
seen = set()
for row in rows:
    if row['판매상태'].strip() != '판매중' or row['전시상태'].strip() != '전시중':
        continue
    identifier = row['상품번호(스마트스토어)'].strip()
    if not identifier.isdigit() or identifier in seen:
        raise ValueError('Invalid or duplicate product ID')
    seen.add(identifier)
    price = int(row['판매가'].replace(',', ''))
    discounted = row['할인가'].strip().replace(',', '')
    sale_price = int(discounted) if discounted else price
    if not 0 < sale_price <= price:
        raise ValueError(f'Invalid price: {identifier}')
    image = row['대표이미지 URL'].strip().replace('http://', 'https://', 1)
    if urlsplit(image).hostname not in {'shop1.phinf.naver.net', 'shop-phinf.pstatic.net', 'shop2.phinf.naver.net'}:
        raise ValueError(f'Unexpected image host: {identifier}')
    products.append({
        'id': identifier, 'name': row['상품명'].strip(),
        'price': price, 'salePrice': sale_price, 'image': image,
        'url': f'https://smartstore.naver.com/kwdt-sasak-dog/products/{identifier}',
        'freeShipping': row['배송비유형'].strip() == '무료',
        'hasOptions': row['옵션'].strip() == 'Y',
    })
target.write_text(json.dumps({'updatedAt': sys.argv[2] if len(sys.argv) > 2 else date.today().isoformat(), 'products': products}, ensure_ascii=False, indent=2) + '\n')
print(f'Imported {len(products)} public products; excluded {len(rows) - len(products)} hidden/non-selling products')
