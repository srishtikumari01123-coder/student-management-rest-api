export function validateStudent(body) {
  const errors = {};
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return {errors: {body: 'Expected a JSON object.'}};
  }
  const text = value => typeof value === 'string' ? value.trim() : '';
  const student = {
    studentId: text(body.studentId).toUpperCase(),
    name: text(body.name),
    email: text(body.email).toLowerCase(),
    course: text(body.course),
    year: body.year,
    status: body.status === undefined ? 'Active' : text(body.status)
  };
  const {studentId, name, email, course, year, status} = student;
  if (!/^[A-Z0-9][A-Z0-9_-]{1,23}$/.test(studentId))
    errors.studentId = 'Use 2–24 letters, digits, hyphens or underscores. Start with a letter or digit.';
  if (!/^\p{L}[\p{L}\p{M} .’'-]{1,79}$/u.test(name) || (name.match(/\p{L}/gu)||[]).length < 2)
    errors.name = 'Enter a name with at least two letters.';
  if (email.length > 254 || !/^[^\s@.]+(?:\.[^\s@.]+)*@(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}$/.test(email))
    errors.email = 'Enter a valid email address.';
  if (course.length < 2 || course.length > 100) errors.course = 'Enter a course of 2–100 characters.';
  if (!Number.isInteger(year) || year < 1 || year > 4) errors.year = 'Use an integer from 1 to 4.';
  if (!['Active','Pending','Inactive'].includes(status)) errors.status = 'Choose Active, Pending or Inactive.';
  return {student, errors};
}
