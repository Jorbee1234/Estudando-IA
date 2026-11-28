// import { type Request, type Response } from 'express'
import { Request, Response } from 'express';
import { Paciente } from './pacienteEntity.js'
import { AppDataSource } from '../data-source.js'
import { Endereco } from '../enderecos/enderecoEntity.js'
import { CPFValido } from './validacaoCPF.js'
import { mapeiaPlano } from '../utils/planoSaudeUtils.js'
import { Consulta } from '../consultas/consultaEntity.js'
import { AppError, Status } from '../error/ErrorHandler.js'
import { encryptPassword } from '../utils/senhaUtils.js'
import { pacienteSchema } from './pacienteYupSchema.js';
import { sanitizacaoPaciente } from './pacienteSanitizations.js'
import { camposNaoPermitidos } from './pacienteDTO.js'
import { emailJaCadastrado } from '../utils/emailUtils.js'

export const consultaPorPaciente = async (
  req: Request,
  res: Response
): Promise<void> => {
  const { userInput } = req.query;
  // Colunas explícitas: nunca expor senha, CPF, telefone ou histórico em busca
  const query = `SELECT id, nome, email, estaAtivo FROM paciente WHERE nome = ?`;
  try {
    const listaPacientes = await AppDataSource.manager.query(query, [userInput]);
    if (listaPacientes.length === 0) {
      res.status(404).json('Paciente não encontrado!');
    } else {
      res.status(200).json(listaPacientes);
    }
  } catch (error) {
    console.log(error)
    res.status(500).json({ message: 'Erro interno do servidor' });
  }
}


export const criarPaciente = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const pacienteData = req.body

    // Anti mass assignment: recusa (em vez de ignorar) qualquer campo fora do contrato
    const proibidos = camposNaoPermitidos(pacienteData)
    if (proibidos.length > 0) {
      console.warn(`[SECURITY] POST /paciente com campos protegidos: ${proibidos.join(', ')} (ip=${req.ip})`)
      res.status(400).json({ message: `Campos não permitidos: ${proibidos.join(', ')}` })
      return
    }

    const pacienteSanitizado: Paciente = sanitizacaoPaciente(pacienteData)
    await pacienteSchema.validate(pacienteSanitizado);

    let {
      cpf,
      nome,
      email,
      senha,
      possuiPlanoSaude,
      endereco,
      telefone,
      planosSaude,
      historico
    } = pacienteSanitizado
    // Campos controlados pelo servidor, nunca pelo cliente (mass assignment)
    const estaAtivo = true
    const imagemUrl = undefined
    const imagem = undefined

    if (!CPFValido(cpf)) {
      throw new AppError('CPF Inválido!')
    }

    const existePacienteComCPF = await AppDataSource.getRepository(Paciente).findOne({
      where: { cpf }
    })
    if (existePacienteComCPF != null) {
      res.status(409).json({ message: 'Já existe um paciente com esse CPF!' })
      return
    }

    if (await emailJaCadastrado(email)) {
      res.status(409).json({ message: 'Já existe uma conta com esse e-mail!' })
      return
    }

    if (possuiPlanoSaude === true && planosSaude !== undefined) {
      // transforma array de numbers em array de strings com os nomes dos planos definidos no enum correspondente
      planosSaude = mapeiaPlano(planosSaude)
    }

    const senhaCriptografada = encryptPassword(senha)
    const paciente = new Paciente(
      cpf,
      nome,
      email,
      senhaCriptografada,
      telefone,
      planosSaude,
      estaAtivo,
      imagemUrl,
      imagem,
      historico
    )
    paciente.possuiPlanoSaude = possuiPlanoSaude
    const enderecoPaciente = new Endereco()

    if (endereco !== undefined) {
      enderecoPaciente.cep = endereco.cep
      enderecoPaciente.rua = endereco.rua
      enderecoPaciente.estado = endereco.estado
      enderecoPaciente.numero = endereco.numero
      enderecoPaciente.complemento = endereco.complemento

      paciente.endereco = enderecoPaciente

      await AppDataSource.manager.save(Endereco, enderecoPaciente)
    }

    await AppDataSource.manager.save(Paciente, paciente)

    const {senha: _senha, cpf: _cpf, ...pacienteSemDadosSensiveis} = paciente

    res.status(202).json(pacienteSemDadosSensiveis)
  } catch (error) {
    if (error.name === 'ValidationError') {
      res.status(400).json({ message: error.message })
    } else {
      res.status(502).json({ 'Paciente não foi criado': error })
      console.log(error)
    }
  }
}

export const exibeTodosPacientes = async (
  req: Request,
  res: Response
): Promise<void> => {
  const tabelaPaciente = AppDataSource.getRepository(Paciente)
  const allPacientes = await tabelaPaciente.find()
  // Minimização (LGPD): listagem só com o necessário, sem CPF/telefone/histórico
  res.status(200).json(
    allPacientes.map(({ id, nome, email, estaAtivo }) => ({ id, nome, email, estaAtivo }))
  )
}

export const lerPaciente = async (
  req: Request,
  res: Response
): Promise<void> => {
  const { id } = req.params
  const paciente = await AppDataSource.manager.findOne(Paciente, {
    where: { id },
    relations: {
      endereco: true,
      imagem: true
    }
  })

  if (paciente === null) {
    res.status(404).json('Paciente não encontrado!')
  } else if (req.userId === paciente.id) {
    res.status(200).json(paciente)
  } else {
    // Clínica/especialista: sem CPF e sem histórico
    const { cpf: _cpf, historico: _historico, ...pacienteResumido } = paciente
    res.status(200).json(pacienteResumido)
  }
}

export const listaConsultasPaciente = async (
  req: Request,
  res: Response
): Promise<Response> => {
  const { id } = req.params
  const paciente = await AppDataSource.manager.findOne(Paciente, {
    where: { id }
  })
  if (paciente == null) {
    throw new AppError('Paciente não encontrado!', Status.NOT_FOUND)
  }
  const consultas = await AppDataSource.manager.find(Consulta, {
    where: { paciente: { id: paciente.id } }
  })

  const consultadasTratadas = consultas.map((consulta) => {
    return {
      id: consulta.id,
      data: consulta.data,
      desejaLembrete: consulta.desejaLembrete,
      lembretes: consulta.lembretes,
      especialista: consulta.especialista
    }
  })

  return res.json(consultadasTratadas)
}

// update
export const atualizarPaciente = async (
  req: Request,
  res: Response
): Promise<void> => {
  // Anti mass assignment: só estes campos são aceitos do cliente.
  // cpf, estaAtivo, imagem, imagemUrl, role e senha NÃO são atualizáveis por aqui.
  const CAMPOS_ATUALIZAVEIS = ['nome', 'email', 'telefone', 'possuiPlanoSaude', 'planosSaude', 'historico']
  const { id } = req.params
  const body = req.body ?? {}

  const dados: Record<string, any> = {}
  for (const campo of CAMPOS_ATUALIZAVEIS) {
    if (body[campo] !== undefined) dados[campo] = body[campo]
  }

  try {
    for (const campo of ['nome', 'email', 'telefone', 'possuiPlanoSaude']) {
      if (campo in dados) await pacienteSchema.validateAt(campo, dados)
    }
  } catch (error) {
    res.status(400).json({ message: error.message })
    return
  }

  if (dados.possuiPlanoSaude === true && dados.planosSaude !== undefined) {
    // transforma array de numbers em array de strings com os nomes dos planos definidos no enum correspondente
    dados.planosSaude = mapeiaPlano(dados.planosSaude)
  }

  try {
    const paciente = await AppDataSource.manager.findOne(Paciente, {
      where: { id },
      relations: ['endereco']
    })

    if (paciente === null) {
      res.status(404).json('Paciente não encontrado!')
    } else {
      Object.assign(paciente, dados)

      await AppDataSource.manager.save(Paciente, paciente)
      const { cpf: _cpf, ...pacienteSemCpf } = paciente
      res.status(200).json(pacienteSemCpf)
    }
  } catch (error) {
    res.status(502).json('Paciente não foi atualizado!')
  }
}

export const atualizarEnderecoPaciente = async (
  req: Request,
  res: Response
): Promise<void> => {
  const { id } = req.params
  const { cep, rua, numero, estado, complemento } = req.body
  const paciente = await AppDataSource.manager.findOne(Paciente, {
    where: { id },
    relations: ['endereco']
  })

  if (paciente === null) {
    res.status(404).json('Paciente não encontrado!')
  } else {
    if (paciente.endereco === null) {
      const endereco = new Endereco()
      endereco.cep = cep
      endereco.rua = rua
      endereco.estado = estado
      endereco.numero = numero
      endereco.complemento = complemento

      paciente.endereco = endereco

      await AppDataSource.manager.save(Endereco, endereco)
    } else {
      paciente.endereco.cep = cep
      paciente.endereco.rua = rua
      paciente.endereco.estado = estado
      paciente.endereco.numero = numero
      paciente.endereco.complemento = complemento
    }

    await AppDataSource.manager.save(Paciente, paciente)

    const { cpf: _cpf, ...pacienteSemCpf } = paciente
    res.status(200).json(pacienteSemCpf)
  }
}

// Não deleta o paciente, fica inativo
export const desativaPaciente = async (
  req: Request,
  res: Response
): Promise<void> => {
  const { id } = req.params
  const paciente = await AppDataSource.manager.findOne(Paciente, {
    where: { id }
  })

  if (paciente === null) {
    res.status(404).json('Paciente não encontrado!')
  } else {
    paciente.estaAtivo = false
    // await AppDataSource.manager.save(Paciente, paciente)

    //! Caso deseje deletar o paciente, basta descomentar a linha abaixo
    await AppDataSource.manager.delete(Paciente, { id: paciente.id })
    res.json({
      message: 'Paciente desativado!'
    })
  }
}
