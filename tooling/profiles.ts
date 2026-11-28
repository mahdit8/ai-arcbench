export const profiles = [
  { id: 'simple-monolith', label: 'Simple Monolith', port: 4311, portVariable: 'MONOLITH_PORT' },
  { id: 'layered', label: 'Layered Architecture', port: 4312, portVariable: 'LAYERED_PORT' },
  { id: 'clean', label: 'Clean Architecture', port: 4313, portVariable: 'CLEAN_PORT' },
  { id: 'hexagonal', label: 'Hexagonal Architecture', port: 4314, portVariable: 'HEXAGONAL_PORT' },
  { id: 'vertical-slice', label: 'Vertical Slice', port: 4315, portVariable: 'VERTICAL_SLICE_PORT' },
  { id: 'modular-monolith', label: 'Modular Monolith', port: 4316, portVariable: 'MODULAR_MONOLITH_PORT' }
] as const;

export function endpoints() {
  return profiles.map(profile => ({
    id: profile.id,
    label: profile.label,
    url: 'http://127.0.0.1:' + (process.env[profile.portVariable] ?? profile.port)
  }));
}
