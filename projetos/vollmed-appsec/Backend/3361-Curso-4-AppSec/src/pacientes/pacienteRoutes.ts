import { Router } from 'express'
import { verificaTokenJWT, verificaProprietario } from '../auth/middlewares/authMiddlewares.js'

import multer from 'multer'
import { Role } from '../auth/roles.js'
import multerConfig from '../config/multer.js'
import { criaImagem, destroiImagem, listaImagemPaciente } from './PacienteImagemController.js'
import {
  atualizarEnderecoPaciente,
  consultaPorPaciente,
  atualizarPaciente,
  criarPaciente,
  desativaPaciente,
  exibeTodosPacientes,
  lerPaciente,
  listaConsultasPaciente,
} from './pacienteController.js'

const upload = multer(multerConfig)

export const pacienteRouter = Router()

// Listagens: apenas profissionais/clínica autenticados (resposta sem dados sensíveis)
pacienteRouter.get('/', verificaTokenJWT(Role.clinica, Role.especialista), exibeTodosPacientes)
pacienteRouter.get('/consulta-por-paciente', verificaTokenJWT(Role.clinica, Role.especialista), consultaPorPaciente)
pacienteRouter.post('/', criarPaciente)

// Dados de um paciente: o próprio paciente, ou clínica/especialista (BOLA)
pacienteRouter.get(
  '/:id',
  verificaTokenJWT(Role.paciente, Role.especialista, Role.clinica),
  verificaProprietario('id', Role.clinica, Role.especialista),
  lerPaciente
)
pacienteRouter.get(
  '/:id/consultas',
  verificaTokenJWT(Role.paciente, Role.especialista, Role.clinica),
  verificaProprietario('id', Role.clinica, Role.especialista),
  listaConsultasPaciente
)

// Escrita: somente o próprio paciente
pacienteRouter.put('/:id', verificaTokenJWT(Role.paciente), verificaProprietario('id'), atualizarPaciente)
pacienteRouter.delete(
  '/:id',
  verificaTokenJWT(Role.paciente),
  verificaProprietario('id'),
  desativaPaciente
)
pacienteRouter.patch(
  '/:id',
  verificaTokenJWT(Role.paciente),
  verificaProprietario('id'),
  atualizarEnderecoPaciente
)

pacienteRouter.post(
  '/:id/images',
  verificaTokenJWT(Role.paciente),
  verificaProprietario('id'),
  upload.single('file'),
  criaImagem
)

pacienteRouter.get(
  '/:id/images',
  verificaTokenJWT(Role.paciente, Role.especialista, Role.clinica),
  verificaProprietario('id', Role.clinica, Role.especialista),
  listaImagemPaciente
)

pacienteRouter.delete(
  '/:id/images',
  verificaTokenJWT(Role.paciente),
  verificaProprietario('id'),
  destroiImagem
)

export default (app) => {
  app.use('/paciente', pacienteRouter)
}
