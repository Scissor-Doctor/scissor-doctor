'use client';

import { useState } from 'react';
import catalog from '../data/products.json';
import { categories, selectProducts } from '../data/product-filters.mjs';
import Icon from './ui-icon';

const PAGE_SIZE = 12;
const won = value => `${value.toLocaleString('ko-KR')}원`;

function ProductPhoto({ product }) {
  const [failed, setFailed] = useState(false);
  return <div className="product-photo">{failed
    ? <div className="product-photo-fallback"><Icon name="scissors"/><span>상품 이미지는<br/>스마트스토어에서 확인해주세요</span></div>
    : <img src={product.image} alt={product.name} loading="lazy" decoding="async" width="480" height="480" onError={() => setFailed(true)}/>}
  </div>;
}

export default function ProductCatalog() {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('전체');
  const [sort, setSort] = useState('default');
  const [limit, setLimit] = useState(PAGE_SIZE);
  const filtered = selectProducts(catalog.products, query, category, sort);
  function reset() { setQuery(''); setCategory('전체'); setSort('default'); setLimit(PAGE_SIZE); }
  return <section id="shop" className="shop-section product-catalog" aria-labelledby="shop-title">
    <div className="section-heading"><div><p className="eyebrow">GAWI DOCTOR COLLECTION</p><h2 id="shop-title">내 손에 맞는 가위를 찾아보세요.</h2></div><p>가위부터 미용 용품까지, 총 {catalog.products.length}개 상품</p></div>
    <div className="catalog-tools">
      <div className="catalog-search"><label htmlFor="product-search">상품 검색</label><input id="product-search" type="search" value={query} placeholder="상품명 검색 · 예: 커브 7인치" onChange={event => {setQuery(event.target.value);setLimit(PAGE_SIZE);}}/></div>
      <div className="catalog-sort"><label htmlFor="product-sort">정렬</label><select id="product-sort" value={sort} onChange={event => {setSort(event.target.value);setLimit(PAGE_SIZE);}}><option value="default">등록 목록순</option><option value="low">낮은 가격순</option><option value="high">높은 가격순</option><option value="name">상품명순</option></select></div>
    </div>
    <div className="catalog-categories" role="group" aria-label="상품 종류">{categories.map(item => <button key={item} type="button" aria-pressed={category === item} onClick={() => {setCategory(item);setLimit(PAGE_SIZE);}}>{item}</button>)}</div>
    <p className="catalog-count" role="status">{category} · {filtered.length}개 상품{filtered.length > limit ? ` 중 ${limit}개 표시` : ''}</p>
    {filtered.length ? <ul className="product-grid">{filtered.slice(0, limit).map(product => <li key={product.id} className="product-card">
      <a className="product-image-link" href={product.url} target="_blank" rel="noopener noreferrer" aria-label={`${product.name} 상품 보기 · 스마트스토어 새 창`}><ProductPhoto product={product}/></a>
      <div className="product-info">
        <div className="product-badges">{product.freeShipping && <span>무료배송</span>}{product.hasOptions && <span>옵션 선택</span>}</div>
        <h3><a href={product.url} target="_blank" rel="noopener noreferrer">{product.name}<span className="sr-only"> · 스마트스토어 새 창</span></a></h3>
        {product.salePrice < product.price && <p className="product-original"><span className="sr-only">정상가 </span><del>{won(product.price)}</del></p>}
        <p className="product-price">{product.salePrice < product.price && <span className="product-discount">{Math.floor((1-product.salePrice/product.price)*100)}%<span className="sr-only"> 할인</span></span>}<strong><span className="sr-only">판매가 </span>{won(product.salePrice)}</strong></p>
        <a className="product-buy" href={product.url} target="_blank" rel="noopener noreferrer">상품 보기·구매 ↗<span className="sr-only"> · {product.name}, 스마트스토어 새 창</span></a>
      </div>
    </li>)}</ul> : <div className="catalog-empty"><p>조건에 맞는 상품이 없습니다.</p><button type="button" onClick={reset}>검색·필터 초기화</button></div>}
    {filtered.length > limit && <button className="catalog-more" type="button" onClick={() => setLimit(value => value + PAGE_SIZE)}>상품 더 보기 ({Math.min(limit, filtered.length)} / {filtered.length})</button>}
    <p className="shop-disclaimer">상품·가격·배송 정보는 {catalog.updatedAt} 제공 목록 기준입니다. 옵션에 따라 가격이 달라질 수 있으며, 최종 가격·재고·배송 조건은 스마트스토어에서 확인해주세요. 주문과 결제는 스마트스토어에서 진행됩니다.</p>
  </section>;
}
