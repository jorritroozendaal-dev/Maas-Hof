import test from 'node:test';
import assert from 'node:assert/strict';
import {calculateBox3,parseBox3Amount,BOX3_RULES} from '../box3-math.mjs';

test('2026 bank and investment figures follow the Belastingdienst examples within assessment-rounding differences',()=>{
  // Official examples round interim amounts and each partner's assessment. This tool keeps full precision and gives a joint indication.
  const examples=[
    [{savings:150000,investments:0},417],
    [{savings:150000,investments:0,hasFiscalPartner:true},144],
    [{savings:150000,investments:275000,debts:100000},4667],
    [{savings:150000,investments:275000,debts:100000,hasFiscalPartner:true},3684],
  ];
  for(const [input,official] of examples) assert.ok(Math.abs(calculateBox3(input).annualTax-official)<3,JSON.stringify(input));
  assert.equal(BOX3_RULES.year,2026);assert.equal(BOX3_RULES.provisionalSavingsAndDebtRates,true);
});
test('exemption is applied proportionally to the asset mix, rather than to one asset class',()=>{
  const input={savings:100000,investments:50000};
  const expected=(100000*0.0128+50000*0.06)*(150000-59357)/150000*0.36;
  assert.equal(calculateBox3(input).annualTax,Math.round(expected*100)/100);
  assert.equal(calculateBox3({savings:0,investments:100000}).annualTax,877.89);
});
test('zero wealth, exemption boundaries and negative net return never produce negative tax or invalid ratios',()=>{
  for(const input of [{savings:0,investments:0},{savings:59357,investments:0},{savings:118714,investments:0,hasFiscalPartner:true},{savings:1000,investments:0,debts:500000},{savings:100000,investments:0,debts:99000}]) {
    const r=calculateBox3(input);assert.equal(r.annualTax,0);assert.ok(Number.isFinite(r.taxableShare));assert.ok(r.netAssets>=0);
  }
  assert.ok(calculateBox3({savings:60000,investments:0}).annualTax>0);
});
test('debt thresholds and exemption double once for fiscal partners using combined amounts',()=>{
  const r=calculateBox3({savings:150000,investments:275000,debts:100000,hasFiscalPartner:true});
  assert.equal(r.deductibleDebts,92400);assert.equal(r.exemption,118714);assert.equal(r.debtThreshold,7600);
  assert.equal(calculateBox3({savings:150000,investments:0,debts:3800}).deductibleDebts,0);
  assert.equal(calculateBox3({savings:150000,investments:0,debts:3801}).deductibleDebts,1);
});
test('Dutch currency input preserves cents and rejects negative, malformed and oversized values',()=>{
  for(const [text,expected] of [['',0],['0',0],['€ 1.234,56',1234.56],['1.234',1234],['1234.56',1234.56],['1000000000',1e9]]) assert.equal(parseBox3Amount(text),expected);
  for(const text of ['-1','1e5','NaN','Infinity','1,234.56','12,345','1000000000,01','<script>']) assert.throws(()=>parseBox3Amount(text));
  for(const bad of [{savings:NaN,investments:0},{savings:-1,investments:0},{savings:1.001,investments:0},{savings:Infinity,investments:0},{savings:0,investments:'10'},{savings:0,investments:0,hasFiscalPartner:'yes'}]) assert.throws(()=>calculateBox3(bad));
});
