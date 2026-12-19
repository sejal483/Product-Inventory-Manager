import test from 'node:test';
import assert from 'node:assert/strict';
import { validateProduct, isUuid } from '../lib/validation.mjs';
const valid = { name: ' Desk ', sku: ' d-1 ', category: 'Office', quantity: 3, price: 199.5 };
test('normalizes a valid product', () => assert.deepEqual(validateProduct(valid), {...valid,name:'Desk',sku:'D-1'}));
test('rejects negative stock', () => assert.equal(validateProduct({...valid, quantity:-1}),null));
test('rejects fractional stock', () => assert.equal(validateProduct({...valid, quantity:1.5}),null));
test('rejects blank names', () => assert.equal(validateProduct({...valid, name:' '}),null));
test('rejects negative and nonnumeric prices', () => {
  assert.equal(validateProduct({...valid, price:-1}),null);
  assert.equal(validateProduct({...valid, price:'123'}),null);
});
test('ignores extra fields',()=>assert.equal(validateProduct({...valid,user_id:'other'}).user_id,undefined));
test('checks UUID format',()=>{assert.equal(isUuid('8dbca37a-6c43-4d8e-8c59-383dedc99f39'),true);assert.equal(isUuid('1'),false)});
