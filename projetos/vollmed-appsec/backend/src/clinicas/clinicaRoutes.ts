/* eslint-disable @typescript-eslint/explicit-function-return-type */
/* eslint-disable @typescript-eslint/no-misused-promises */
import { verificaTokenJWT, verificaProprietario } from '../auth/middlewares/authMiddlewares.js'
import { Role } from '../auth/roles.js'
import { Router } from 'express'
import {
  listarClinicas,
  criarClinica,
  buscarClinica,
  atualizarClinica,
  deletarClinica,
  listaEspecialistasPorClinica,
  atualizaEspecialistaPeloIdDaClinica
} from './clinicaController.js'

export const clinicaRouter = Router()
clinicaRouter.get('/', listarClinicas)
clinicaRouter.post('/', criarClinica)
clinicaRouter.get('/:id', buscarClinica)
clinicaRouter.put('/:id', verificaTokenJWT(Role.clinica), verificaProprietario('id'), atualizarClinica)
clinicaRouter.delete('/:id', verificaTokenJWT(Role.clinica), verificaProprietario('id'), deletarClinica)

clinicaRouter.post('/:id/especialista', verificaTokenJWT(Role.clinica), verificaProprietario('id'), atualizaEspecialistaPeloIdDaClinica)

// listar todos os especialistas de uma clinica especificada pelo id
clinicaRouter.get('/:id/especialista', listaEspecialistasPorClinica)

export default (app) => {
  app.use('/clinica', clinicaRouter)
}
