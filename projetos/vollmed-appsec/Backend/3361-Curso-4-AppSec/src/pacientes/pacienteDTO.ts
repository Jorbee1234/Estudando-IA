import { type Paciente } from './pacienteEntity.js'

/**
 * Contrato de entrada do POST /paciente.
 * Só o que o CLIENTE pode informar. Ficam de fora (definidos pelo servidor):
 * id, role, estaAtivo, imagem, imagemUrl e qualquer flag de privilégio.
 */
export type CriarPacienteDTO = Pick<
Paciente,
'cpf' | 'nome' | 'email' | 'senha' | 'telefone' | 'possuiPlanoSaude' | 'planosSaude' | 'historico'
> & {
  endereco?: { cep: string, rua: string, estado: string, numero: number, complemento: string }
}

// `as const satisfies` garante em tempo de compilação que cada chave existe no DTO
export const CAMPOS_PERMITIDOS_CRIACAO = [
  'cpf', 'nome', 'email', 'senha', 'telefone',
  'possuiPlanoSaude', 'planosSaude', 'historico', 'endereco'
] as const satisfies ReadonlyArray<keyof CriarPacienteDTO>

/** Devolve os campos do body que NÃO fazem parte do contrato (tentativa de mass assignment). */
export function camposNaoPermitidos (body: unknown): string[] {
  if (typeof body !== 'object' || body === null || Array.isArray(body)) return []
  const permitidos: readonly string[] = CAMPOS_PERMITIDOS_CRIACAO
  return Object.keys(body).filter((campo) => !permitidos.includes(campo))
}
