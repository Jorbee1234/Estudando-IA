/* eslint-disable @typescript-eslint/explicit-function-return-type */
/* eslint-disable @typescript-eslint/no-misused-promises */
import { Router } from 'express'
import { buscaConsultaPorId, criaConsulta, deletaConsulta, listaConsultas } from './consultaController.js'
import { verificaTokenJWT } from '../auth/middlewares/authMiddlewares.js'
import { Role } from '../auth/roles.js'

export const consultaRouter = Router()
// A propriedade de cada consulta é verificada no controller (BOLA)
consultaRouter.post('/', verificaTokenJWT(Role.paciente, Role.clinica), criaConsulta)
consultaRouter.get('/', verificaTokenJWT(Role.clinica), listaConsultas)
consultaRouter.get('/:id', verificaTokenJWT(Role.paciente, Role.especialista, Role.clinica), buscaConsultaPorId)
consultaRouter.delete('/:id', verificaTokenJWT(Role.paciente, Role.especialista, Role.clinica), deletaConsulta)

export default (app) => {
  app.use('/consulta', consultaRouter)
}
