require('dotenv').config();

const {
  test,
  before,
  after,
} = require('node:test');

const assert = require('node:assert/strict');
const jwt = require('jsonwebtoken');

const {
  sequelize,
  User,
  CandidateProfile,
} = require('../src/models');

const {
  generateToken,
} = require('../src/utils/jwt.util');

const BASE_URL =
  process.env.TEST_BASE_URL ||
  'http://localhost:5000';

const PROFILE_URL =
  `${BASE_URL}/api/candidate/profile`;

let candidate;
let otherCandidate;

let originalUser;
let originalProfile;
let otherOriginalProfile;

let candidateToken;
let wrongRoleToken;
let expiredToken;

/**
 * Send HTTP requests to Candidate API.
 */
async function request(
  method = 'GET',
  token,
  body
) {
  const headers = {
    'Content-Type': 'application/json',
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(PROFILE_URL, {
    method,
    headers,
    ...(body !== undefined
      ? { body: JSON.stringify(body) }
      : {}),
  });

  return {
    status: response.status,
    body: await response.json(),
  };
}

/**
 * Prepare local test fixtures.
 */
before(async () => {
  assert.ok(
    process.env.JWT_SECRET,
    'JWT_SECRET is missing'
  );

  await sequelize.authenticate();

  candidate = await User.findOne({
    where: {
      email: 'hb-candidate-test@example.invalid',
      role: 'CANDIDATE',
      is_active: true,
    },
  });

  assert.ok(candidate, 'Test candidate not found');

  originalUser = candidate.toJSON();

  const profile = await CandidateProfile.findOne({
    where: {
      user_id: candidate.id,
    },
  });

  assert.ok(profile, 'Test profile not found');

  originalProfile = profile.toJSON();

  otherCandidate = await User.findOne({
    where: {
      email: 'hb-candidate-empty@example.invalid',
      role: 'CANDIDATE',
      is_active: true,
    },
  });

  assert.ok(
    otherCandidate,
    'Second test candidate not found'
  );

  const otherProfile =
    await CandidateProfile.findOne({
      where: {
        user_id: otherCandidate.id,
      },
    });

  otherOriginalProfile = otherProfile
    ? otherProfile.toJSON()
    : null;

  const payload = {
    id: candidate.id,
    email: candidate.email,
    role: candidate.role,
  };

  candidateToken = generateToken(payload);

  wrongRoleToken = generateToken({
    ...payload,
    role: 'EMPLOYER',
  });

  expiredToken = jwt.sign(
    payload,
    process.env.JWT_SECRET,
    { expiresIn: -60 }
  );
});

/**
 * Restore modified fixture data.
 */
after(async () => {
  try {
    if (originalUser) {
      await User.update(
        {
          full_name: originalUser.full_name,
        },
        {
          where: { id: originalUser.id },
        }
      );
    }

    if (originalProfile) {
      await CandidateProfile.update(
        {
          phone: originalProfile.phone,
          address: originalProfile.address,
          bio: originalProfile.bio,
          education: originalProfile.education,
          skills: originalProfile.skills,
          experience: originalProfile.experience,
          preferences: originalProfile.preferences,
        },
        {
          where: { id: originalProfile.id },
        }
      );
    }
  } finally {
    await sequelize.close();
  }
});

test('GET profile rejects missing JWT', async () => {
  const result = await request();

  assert.equal(result.status, 401);
  assert.equal(result.body.success, false);
});

test('GET profile rejects invalid JWT', async () => {
  const result = await request(
    'GET',
    'invalid-token'
  );

  assert.equal(result.status, 401);
});

test('GET profile rejects expired JWT', async () => {
  const result = await request(
    'GET',
    expiredToken
  );

  assert.equal(result.status, 401);
});

test('GET profile rejects incorrect role', async () => {
  const result = await request(
    'GET',
    wrongRoleToken
  );

  assert.equal(result.status, 403);
});

test('GET profile returns candidate data', async () => {
  const result = await request(
    'GET',
    candidateToken
  );

  assert.equal(result.status, 200);
  assert.equal(result.body.success, true);
  assert.equal(result.body.data.id, candidate.id);
  assert.equal(result.body.data.role, 'CANDIDATE');

  assert.equal(
    Object.hasOwn(result.body.data, 'password'),
    false
  );
});

test('PUT profile rejects missing JWT', async () => {
  const result = await request(
    'PUT',
    undefined,
    { full_name: 'Unauthorized update' }
  );

  assert.equal(result.status, 401);
});

test('PUT profile rejects incorrect role', async () => {
  const result = await request(
    'PUT',
    wrongRoleToken,
    { full_name: 'Unauthorized update' }
  );

  assert.equal(result.status, 403);
});

test('PUT profile updates valid data', async () => {
  const data = {
    full_name: 'Integration Test Candidate',
    phone: '0912345678',
    bio: 'Integration test biography',
    skills: ['JavaScript', 'Node.js'],
    education: [
      {
        school: 'International University',
        major: 'Information Technology',
      },
    ],
    experience: [
      {
        company: 'Example Company',
        position: 'Backend Intern',
      },
    ],
    preferences: {
      level: 'INTERN',
      work_type: 'HYBRID',
    },
  };

  const result = await request(
    'PUT',
    candidateToken,
    data
  );

  assert.equal(result.status, 200);
  assert.equal(result.body.success, true);

  assert.equal(
    result.body.data.full_name,
    data.full_name
  );

  for (const field of [
    'phone',
    'bio',
    'skills',
    'education',
    'experience',
    'preferences',
  ]) {
    assert.deepEqual(
      result.body.data.candidateProfile[field],
      data[field]
    );
  }
});

test('GET confirms persisted profile update', async () => {
  const result = await request(
    'GET',
    candidateToken
  );

  assert.equal(result.status, 200);

  assert.equal(
    result.body.data.full_name,
    'Integration Test Candidate'
  );

  assert.deepEqual(
    result.body.data.candidateProfile.skills,
    ['JavaScript', 'Node.js']
  );
});

test('PUT profile supports partial updates', async () => {
  const result = await request(
    'PUT',
    candidateToken,
    {
      bio: 'Partial update test',
    }
  );

  assert.equal(result.status, 200);

  assert.equal(
    result.body.data.candidateProfile.bio,
    'Partial update test'
  );

  assert.deepEqual(
    result.body.data.candidateProfile.skills,
    ['JavaScript', 'Node.js']
  );
});

test('PUT profile rejects invalid payloads', async () => {
  const invalidInputs = [
    {},
    { full_name: '' },
    { phone: 'invalid' },
    { skills: 'JavaScript' },
    { education: [{}] },
    { experience: [123] },
    {
      preferences: {
        expected_salary_min: 10000000,
        expected_salary_max: 5000000,
      },
    },
  ];

  for (const body of invalidInputs) {
    const result = await request(
      'PUT',
      candidateToken,
      body
    );

    assert.equal(result.status, 400);
    assert.equal(result.body.success, false);
  }
});

test('PUT profile prevents privilege escalation', async () => {
  const result = await request(
    'PUT',
    candidateToken,
    {
      role: 'ADMIN',
      is_active: false,
    }
  );

  assert.equal(result.status, 400);

  const currentUser = await User.findByPk(
    candidate.id
  );

  assert.equal(currentUser.role, 'CANDIDATE');
  assert.equal(currentUser.is_active, true);
});

test('PUT profile prevents ownership changes', async () => {
  const result = await request(
    'PUT',
    candidateToken,
    {
      user_id: otherCandidate.id,
      bio: 'Unauthorized ownership change',
    }
  );

  assert.equal(result.status, 400);

  const otherProfile =
    await CandidateProfile.findOne({
      where: {
        user_id: otherCandidate.id,
      },
    });

  assert.deepEqual(
    otherProfile ? otherProfile.toJSON() : null,
    otherOriginalProfile
  );
});

test('PUT profile cannot change password', async () => {
  const result = await request(
    'PUT',
    candidateToken,
    {
      password: 'unauthorized-change',
    }
  );

  assert.equal(result.status, 400);

  const currentUser = await User.findByPk(
    candidate.id
  );

  assert.equal(
    currentUser.password,
    originalUser.password
  );
});

test('Invalid updates preserve valid profile data', async () => {
  const result = await request(
    'GET',
    candidateToken
  );

  assert.equal(result.status, 200);

  assert.equal(
    result.body.data.full_name,
    'Integration Test Candidate'
  );

  assert.equal(
    result.body.data.candidateProfile.bio,
    'Partial update test'
  );
});