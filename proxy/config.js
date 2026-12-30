module.exports = function createProxyConfig(name) {
  const key = 'COTE_API_TARGET_' + name.toUpperCase();
  const origin =
    process.env[key] ||
    process.env.COTE_API_TARGET ||
    (name === 'local' ? 'http://localhost:3000' : undefined);
  if (!origin)
    throw new Error('Set ' + key + ' or COTE_API_TARGET before starting the ' + name + ' server.');
  const target = new URL(origin);
  if (
    !['http:', 'https:'].includes(target.protocol) ||
    target.pathname !== '/' ||
    target.username ||
    target.password ||
    target.search ||
    target.hash
  ) {
    throw new Error('COTE_API_TARGET must be an HTTP(S) origin without credentials or a path.');
  }

  // Match service prefixes and preserve the API path and query string.
  return {
    '^/api/v1/': {
      target: target.origin,
      secure: true,
      changeOrigin: true,
    },
  };
};
