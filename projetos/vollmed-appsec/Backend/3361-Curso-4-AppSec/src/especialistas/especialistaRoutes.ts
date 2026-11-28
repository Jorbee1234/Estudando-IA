import { Router, Response } from 'express'
import {
  especialistas,
  criarEspecialista,
  especialistaById,
  atualizarEspecialista,
  apagarEspecialista,
  atualizaContato,
  buscarEspecialistas
} from './especialistaController.js'
import { Role } from '../auth/roles.js'
import { verificaTokenJWT, verificaProprietario } from '../auth/middlewares/authMiddlewares.js'

export const especialistaRouter = Router()

especialistaRouter.get('/', especialistas)
especialistaRouter.post('/', verificaTokenJWT(Role.clinica), criarEspecialista)
especialistaRouter.get('/busca', buscarEspecialistas)
especialistaRouter.get('/:id', especialistaById)
especialistaRouter.put(
  '/:id',
  verificaTokenJWT(Role.especialista),
  verificaProprietario('id'),
  atualizarEspecialista
)
especialistaRouter.delete(
  '/:id',
  verificaTokenJWT(Role.clinica, Role.especialista),
  verificaProprietario('id', Role.clinica),
  apagarEspecialista
)
especialistaRouter.patch(
  '/:id',
  verificaTokenJWT(Role.especialista),
  verificaProprietario('id'),
  atualizaContato
)

export default (app) => {
  app.use('/especialista', especialistaRouter)
}
