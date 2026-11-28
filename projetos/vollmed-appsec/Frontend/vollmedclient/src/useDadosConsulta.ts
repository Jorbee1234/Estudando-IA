import { useMemo } from "react";
import IConsulta from "./types/IConsulta";
import IProfissional from "./types/IProfissional";
import useFetch from "./useFetch";

// Formato real devolvido por GET /consulta (os componentes foram feitos para o mock do json-server)
interface IConsultaApi {
    id: string,
    data: string,
    especialista?: Partial<IProfissional>,
    paciente?: { id: string, nome?: string }
}

const paraConsultaDoDashboard = (c: IConsultaApi): IConsulta => {
    const data = new Date(c.data);
    return {
        id: c.id,
        data: c.data,
        horario: isNaN(data.getTime()) ? "-" : data.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit", timeZone: "UTC" }),
        profissional: [{ nome: "-", especialidade: "-", ...c.especialista }],
        especialidade: c.especialista?.especialidade ?? "-",
        paciente: c.paciente?.nome ?? "-",
        modalidade: "Presencial" // a API ainda não tem esse campo
    } as unknown as IConsulta;
}

const useDadosConsulta = () => {
    const { dados, erro } = useFetch<IConsultaApi[]>({ url: 'consulta' });
    const consultas = useMemo(
        () => (Array.isArray(dados) ? dados.map(paraConsultaDoDashboard) : null),
        [dados]
    );
    return { dados: consultas, erro };
}

export default useDadosConsulta;
