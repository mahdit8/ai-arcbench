export const profiles = [
  { id: 'simple-monolith', label: 'Simple Monolith', port: 4311, portVariable: 'MONOLITH_PORT' },
  { id: 'layered', label: 'Layered Architecture', port: 4312, portVariable: 'LAYERED_PORT' }
] as const;

export function endpoints() {
  return profiles.map(profile => ({
    id: profile.id,
    label: profile.label,
    url: 'http://127.0.0.1:' + (process.env[profile.portVariable] ?? profile.port)
  }));
}
