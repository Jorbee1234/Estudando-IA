import { type Request, type Response } from 'express'
import { AppDataSource } from '../data-source.js'
import { Consulta } from './consultaEntity.js'
import {
  estaAtivoEspecialista,
  estaAtivoPaciente,
  validaAntecedenciaMinima,
  validaClinicaEstaAberta,
  pacienteEstaDisponivel,
  especialistaEstaDisponivel
} from './consultaValidacoes.js'
import { mapeiaLembretes } from '../utils/consultaUtils.js'
import { AppError, Status } from '../error/ErrorHandler.js'
import { Role } from '../auth/roles.js'

// Resposta mínima (LGPD): nunca devolver CPF, telefone ou histórico do paciente numa consulta
const serializaConsulta = (consulta: Consulta): any => ({
  id: consulta.id,
  data: consulta.data,
  desejaLembrete: consulta.desejaLembrete,
  lembretes: consulta.lembretes,
  especialista: consulta.especialista,
  // na criação, `paciente` ainda é só o id (string)
  paciente: typeof consulta.paciente === 'string'
    ? { id: consulta.paciente }
    : consulta.paciente != null
      ? { id: consulta.paciente.id, nome: consulta.paciente.nome }
      : undefined
})

// BOLA: clínica vê tudo; paciente/especialista só as próprias consultas
const podeAcessarConsulta = (req: Request, consulta: Consulta): boolean => {
  if (req.userRole === Role.clinica) return true
  if (req.userRole === Role.paciente) return consulta.paciente?.id === req.userId
  if (req.userRole === Role.especialista) return consulta.especialista?.id === req.userId
  return false
}

export const criaConsulta = async (
  req: Request,
  res: Response
): Promise<Response> => {
  const { especialista, data, desejaLembrete, lembretes } = req.body
  // Paciente só agenda para si mesmo; o id do corpo é ignorado
  const paciente = req.userRole === Role.paciente ? req.userId : req.body.paciente

  if (!validaClinicaEstaAberta(data)) {
    throw new AppError('A clinica não está aberta nesse horário')
  }

  if (!validaAntecedenciaMinima(data, 30)) {
    throw new AppError(
      'A consulta deve ser agendada com 30 minutos de antecedência', Status.BAD_REQUEST
    )
  }
  const situacaoPaciente = await estaAtivoPaciente(paciente)
  if (!situacaoPaciente) {
    throw new AppError('Paciente não está ativo', Status.BAD_REQUEST)
  }

  const situacaoEspecialista = await estaAtivoEspecialista(especialista)

  if (!situacaoEspecialista) {
    throw new AppError('Especialista não está ativo', Status.BAD_REQUEST)
  }

  if (!(await pacienteEstaDisponivel(paciente, data))) {
    throw new AppError('Paciente não está disponível nesse horário', Status.BAD_REQUEST)
  }

  if (!(await especialistaEstaDisponivel(especialista, data))) {
    throw new AppError('Paciente não está disponível nesse horário', Status.BAD_REQUEST)
  }

  const consulta = new Consulta()

  consulta.especialista = especialista
  consulta.paciente = paciente
  consulta.data = data
  consulta.desejaLembrete = desejaLembrete

  if (desejaLembrete === true && lembretes !== undefined) {
    consulta.lembretes = mapeiaLembretes(lembretes)
  }
  await AppDataSource.manager.save(Consulta, consulta)
  return res.json(serializaConsulta(consulta))
}

export const listaConsultas = async (
  req: Request,
  res: Response
): Promise<Response> => {
  const consultas = await AppDataSource.manager.find(Consulta)

  return res.json(consultas.map(serializaConsulta))
}

//! Não devolve resposta ao cliente, caso não encontre a consulta
export const buscaConsultaPorId = async (req: Request, res: Response
): Promise<void> => {
  const { id } = req.params
  const consulta = await AppDataSource.manager.findOne(Consulta, { where: { id }, relations: ['paciente', 'especialista'] })

  // Mesma resposta para "não existe" e "não é sua": não revela a existência de consultas alheias
  if (consulta === null || !podeAcessarConsulta(req, consulta)) {
    throw new AppError('Consulta não encontrada', Status.NOT_FOUND)
  }
  res.json(serializaConsulta(consulta))
}

export const deletaConsulta = async (
  req: Request,
  res: Response
): Promise<void> => {
  const { id } = req.params
  const { motivoCancelamento } = req.body
  const consulta = await AppDataSource.manager.findOne(Consulta, {
    where: { id }
  })

  if (consulta == null || !podeAcessarConsulta(req, consulta)) {
    throw new AppError('Consulta não encontrada', Status.NOT_FOUND)
  }

  const HORA = 60 * 24
  if (!validaAntecedenciaMinima(consulta.data, HORA)) {
    throw new AppError(
      'A consulta deve ser desmarcada com 1 dia de antecedência'
    )
  }

  consulta.cancelar = motivoCancelamento

  await AppDataSource.manager.delete(Consulta, { id })
  res.json('Consulta cancelada com sucesso')
}
