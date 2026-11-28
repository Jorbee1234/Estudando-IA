import styled from "styled-components";
import CampoDigitacao from "../../components/CampoDigitacao";
import {useEffect, useState} from 'react';
import Botao from "../../components/Botao";
import { Link, useNavigate } from "react-router-dom";
import logo from './Logo.png';
import usePost from "../../usePost";
import autenticaStore from "../../stores/autentica.store";
import { lerToken } from "../../authToken";

const Imagem = styled.img`
  padding: 2em 0;
`;

const Titulo = styled.h2`
  font-weight: 700;
  font-size: 24px;
  line-height: 28px;
  color: var(--cinza)
`;

const Paragrafo = styled.p`
  font-weight: 400;
  font-size: 16px;
  line-height: 19px;
  color: var(--azul-escuro)
`;

const ParagrafoCadastro = styled(Paragrafo)`
  color: var(--cinza);
`;

const LinkCustomizado = styled(Link)`
  color: var(--azul-claro);
  font-weight: 700;
  text-decoration: none;
`;

const Formulario = styled.form`
  width: 50%;
  display: flex;
  flex-direction: column;
  align-items: center;
`;

const BotaoCustomizado = styled(Botao)`
  width: 70%;
`;

interface ILogin  {
  email: string,
  senha: string
}

export default function Login() {
    const [email, setEmail] = useState('');
    const [senha, setSenha] = useState('');
    const {cadastrarDados, erro, sucesso, resposta} = usePost();
    const navigate = useNavigate();
    const [aviso, setAviso] = useState("");

    const handleLogin = async (event: React.FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      const usuario: ILogin = {
        email: email,
        senha: senha
      }
      setAviso("");
      try {
        cadastrarDados({ url: "auth/login", dados: usuario })
      } catch (erro) {
        erro && console.log('Não foi possível fazer o login')
      }
    }
  
    useEffect(() => {
      const token = resposta || localStorage.getItem('token');
      if (!token) return;

      const info = lerToken(token);
      if (!info || info.expirado) {
        // token antigo/inválido salvo no navegador: descarta em vez de pular para o dashboard
        localStorage.removeItem('token');
        return;
      }
      if (info.role !== 'CLINICA') {
        // o dashboard é da clínica; paciente/especialista tomariam 403 e ficariam voltando ao login
        localStorage.removeItem('token');
        setAviso('Este painel é exclusivo para clínicas. Entre com uma conta de clínica.');
        return;
      }
      autenticaStore.login({ email: email, token: token });
      navigate("/dashboard");
    }, [email, navigate, resposta]);
  

    return (
        <>
        <Imagem src={logo} alt="Logo da Voll" />
        <Titulo>Faça login em sua conta</Titulo>
        <Formulario onSubmit={handleLogin} id="formulario">
            <CampoDigitacao tipo="email" label="Email" valor={email} placeholder="Insira seu endereço de email" onChange={setEmail} 
            dataTest="inputLoginEmail"/>
            <CampoDigitacao tipo="password" label="Senha" valor={senha} placeholder="Insira sua senha" onChange={setSenha} 
            dataTest="inputLoginSenha"/>
            <BotaoCustomizado type="submit" form="formulario" data-test="botaoTeste">Entrar</BotaoCustomizado>
        </Formulario>
        
        {(aviso || erro) && <Paragrafo role="alert" style={{ color: "crimson" }}>{aviso || erro}</Paragrafo>}
        <Paragrafo>Esqueceu sua senha?</Paragrafo>
        <ParagrafoCadastro>Ainda não tem conta? <LinkCustomizado to="/cadastro">Faça seu cadastro!</LinkCustomizado></ParagrafoCadastro>
        </>  
      
    )
    
  
}
