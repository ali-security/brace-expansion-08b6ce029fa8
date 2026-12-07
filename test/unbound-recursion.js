var test = require('tape');
var expand = require('..');


// https://github.com/juliangruber/brace-expansion/security/advisories/GHSA-3jxr-9vmj-r5cp
test('unbound recursion', function (t) {
  // A run of non-expanding `{}` groups used to expand `post` once per group,
  // doubling the work on every group. This 30-group, 90 byte input blocked
  // for minutes.
  var str =
    'a{},{},{},{},{},{},{},{},{},{},{},{},{},{},{},{},{},{},{},{},{},{},{},{},{},{},{},{},{},{}'
  var startTime = Date.now()
  var expanded = expand(str)
  var endTime = Date.now()
  var timeTaken = endTime - startTime
  t.deepEqual(expanded, [str], 'does not expand')
  t.ok(
    timeTaken < 1000,
    'Expected time (' + timeTaken + 'ms) to be less than 1000ms'
  )
  t.end()
})

// The `{a},b}` rewrite used to restart expansion by recursing, once per
// non-expanding `{}` group, so a long enough run of them exhausted the stack.
test('long run of non-expanding groups does not overflow the stack', function (t) {
  var parts = []
  for (var i = 0; i < 5000; i++) parts.push('{}')
  var str = parts.join(',')
  var startTime = Date.now()
  var expanded
  t.doesNotThrow(function () {
    expanded = expand(str)
  })
  var duration = Date.now() - startTime
  t.deepEqual(expanded, [str], 'does not expand')
  t.ok(
    duration < 5000,
    'expected expansion to be less than 5000ms: ' + duration + 'ms'
  )
  t.end()
})
