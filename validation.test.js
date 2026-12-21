import test from 'node:test';
import assert from 'node:assert/strict';
import {validateStudent} from './validation.js';

const record={studentId:' st-001 ',name:'Aditi Verma',email:'ADITI@example.com',course:'Data Analytics',year:2};
test('normalizes identifiers and defaults status',()=>{
  const {student,errors}=validateStudent(record);
  assert.deepEqual(errors,{});
  assert.equal(student.studentId,'ST-001');
  assert.equal(student.email,'aditi@example.com');
  assert.equal(student.status,'Active');
});
test('rejects invalid types, ranges and empty values',()=>{
  for (const [field,value] of Object.entries({studentId:'!!',name:1,email:'bad@',course:' ',year:5,status:'New'}))
    assert.ok(validateStudent({...record,[field]:value}).errors[field]);
});
test('rejects non-object input',()=>{
  for (const value of [null, [], 0]) assert.ok(validateStudent(value).errors.body);
});
