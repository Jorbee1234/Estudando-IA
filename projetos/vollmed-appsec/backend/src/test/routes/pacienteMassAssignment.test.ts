/**
 * Teste de segurança: Mass Assignment em POST /paciente.
 * Tenta injetar campos protegidos (role, isAdmin, estaAtivo, id, imagem...)
 * e verifica que o servidor (1) nunca os persiste e (2) recusa a requisição.
 */
import express from 'express'
import request from 'supertest'

process.env.SECRET_KEY_CRYPTO = 'chave-de-teste'

const mockSave = jest.fn(async (_entity: unknown, obj: unknown) => obj)
const mockFindOne = jest.fn(async () => null)

jest.mock('../../data-source.js', () => ({
  AppDataSource: {
    getRepository: () => ({ findOne: mockFindOne }),
    manager: { save: mockSave }
  }
}))

// evita chamada de rede à API de CEP
jest.mock('cep-promise', () => ({
  __esModule: true,
  default: async (c: string) => ({ cep: c })
}))

// importados depois dos mocks (jest.mock é içado pelo ts-jest)
import { criarPaciente } from '../../pacientes/pacienteController'
import { Paciente } from '../../pacientes/pacienteEntity'

const app = express()
app.use(express.json())
app.post('/paciente', criarPaciente)

const pacienteValido = {
  cpf: '52998224725',
  nome: 'Maria Souza',
  email: 'maria@exemplo.com',
  senha: 'Senha@1234',
  telefone: '11987654321',
  possuiPlanoSaude: false,
  endereco: { cep: '01001000', rua: 'Praca da Se', estado: 'SP', numero: 10, complemento: 'Casa' }
}

const camposMaliciosos = {
  role: 'CLINICA',
  isAdmin: true,
  estaAtivo: false,
  id: '00000000-0000-0000-0000-000000000000',
  imagem: { id: 'imagem-da-vitima' },
  imagemUrl: 'http://evil.example/x.png'
}

const pacienteSalvo = (): any =>
  mockSave.mock.calls.map(([, obj]) => obj).find((o) => o instanceof Paciente)

describe('POST /paciente - Mass Assignment', () => {
  beforeEach(() => {
    mockSave.mockClear()
    mockFindOne.mockClear()
  })

  it('cadastro legítimo funciona e nunca devolve senha/cpf', async () => {
    const res = await request(app).post('/paciente').send(pacienteValido)

    expect(res.status).toBe(202)
    expect(res.body).not.toHaveProperty('senha')
    expect(res.body).not.toHaveProperty('cpf')
  })

  it('NÃO persiste campos protegidos injetados no JSON (defesa em profundidade)', async () => {
    await request(app).post('/paciente').send({ ...pacienteValido, ...camposMaliciosos })

    const salvo = pacienteSalvo()
    if (salvo === undefined) return // recusado antes de persistir: também é seguro

    expect(salvo.role).toBe('PACIENTE') // não virou CLINICA
    expect(salvo).not.toHaveProperty('isAdmin')
    expect(salvo.estaAtivo).toBe(true) // cliente não escolhe o próprio status
    expect(salvo.id).toBeUndefined() // cliente não escolhe a PK
    expect(salvo.imagem).toBeUndefined() // não vincula imagem de outra pessoa
    expect(salvo.imagemUrl).toBeUndefined()
  })

  it.each(Object.keys(camposMaliciosos))(
    'REJEITA com 400 a requisição que contém o campo protegido "%s"',
    async (campo) => {
      const res = await request(app)
        .post('/paciente')
        .send({ ...pacienteValido, [campo]: (camposMaliciosos as any)[campo] })

      expect(res.status).toBe(400)
      expect(res.body.message).toContain(campo)
      expect(mockSave).not.toHaveBeenCalled() // nada foi gravado no banco
    }
  )
})
