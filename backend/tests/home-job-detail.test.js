const { test } = require('node:test');
const assert = require('node:assert/strict');

const BASE_URL =
  process.env.TEST_BASE_URL ||
  'http://localhost:5000';

test('Job listing returns only approved jobs', async () => {
  const response = await fetch(
    `${BASE_URL}/api/home/jobs`
  );

  assert.equal(response.status, 200);

  const body = await response.json();

  assert.equal(body.success, true);
  assert.ok(Array.isArray(body.data.items));

  for (const job of body.data.items) {
    assert.equal(job.status, 'APPROVED');
  }
});

test('Job detail returns 400 for invalid IDs', async () => {
  const invalidIds = [
    '0',
    '-1',
    'abc',
    '1.5',
    '1e2',
    '0x10',
    '4294967296'
  ];

  for (const id of invalidIds) {
    const response = await fetch(
      `${BASE_URL}/api/home/jobs/${id}`
    );

    assert.equal(response.status, 400);

    const body = await response.json();
    assert.equal(body.success, false);
  }
});

const fixtures = [
  ['APPROVED', process.env.TEST_APPROVED_JOB_ID, 200],
  ['PENDING', process.env.TEST_PENDING_JOB_ID, 404],
  ['REJECTED', process.env.TEST_REJECTED_JOB_ID, 404],
  ['CLOSED', process.env.TEST_CLOSED_JOB_ID, 404],
  ['HIDDEN_TIER1', process.env.TEST_HIDDEN_JOB_ID, 404]
];

for (const [status, id, expectedStatus] of fixtures) {
  test(
    `Job detail handles ${status} jobs correctly`,
    { skip: !id },
    async () => {
      const response = await fetch(
        `${BASE_URL}/api/home/jobs/${id}`
      );

      assert.equal(response.status, expectedStatus);

      const body = await response.json();

      if (expectedStatus === 200) {
        assert.equal(body.success, true);
        assert.equal(body.data.status, 'APPROVED');
        assert.equal(Number(body.data.id), Number(id));
        assert.ok(body.data.company);
      } else {
        assert.equal(body.success, false);
      }
    }
  );
}