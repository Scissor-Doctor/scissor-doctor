export const categories = ['전체', '커브 가위', '민가위', '숱·요술 가위', '왼손 가위', '세트', '미용 용품'];
export function productCategories(name) {
  if (/고무링|바리깡|클리퍼|이발기|브러|브러쉬|펫브러|가위집|가위 집|가방|파우치|케이스|스틸 빗|고양이빗/.test(name)) return ['미용 용품'];
  const tags = [];
  if (/커브/.test(name)) tags.push('커브 가위');
  if (/민가위|민,/.test(name)) tags.push('민가위');
  if (/숱|요술|매직/.test(name)) tags.push('숱·요술 가위');
  if (/왼손/.test(name)) tags.push('왼손 가위');
  if (/세트|셋트/.test(name)) tags.push('세트');
  return tags;
}
export function selectProducts(products, query = '', category = '전체', sort = 'default') {
  const words = query.toLocaleLowerCase('ko').trim().split(/\s+/).filter(Boolean);
  const selected = products.filter(p => words.every(word => p.name.toLocaleLowerCase('ko').includes(word)) && (category === '전체' || productCategories(p.name).includes(category)));
  if (sort === 'low') selected.sort((a, b) => a.salePrice - b.salePrice);
  if (sort === 'high') selected.sort((a, b) => b.salePrice - a.salePrice);
  if (sort === 'name') selected.sort((a, b) => a.name.localeCompare(b.name, 'ko'));
  return selected;
}
