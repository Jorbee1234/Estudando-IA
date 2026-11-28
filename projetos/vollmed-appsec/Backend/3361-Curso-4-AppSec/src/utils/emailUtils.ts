import { AppDataSource } from '../data-source.js'
import { Autenticaveis } from '../auth/authEntity.js'

/** E-mail é a chave de login de paciente, especialista e clínica: precisa ser único entre os três. */
export async function emailJaCadastrado (email: string): Promise<boolean> {
  const existente = await AppDataSource.manager.findOne(Autenticaveis, {
    select: ['id'],
    where: { email }
  })
  return existente != null
}
