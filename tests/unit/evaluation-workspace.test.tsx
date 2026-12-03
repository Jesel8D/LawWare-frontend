import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, expect, it, vi } from 'vitest';
import { EvaluationWorkspace } from '@/features/academic/evaluation-workspace';

afterEach(()=>vi.unstubAllGlobals());

it('permite revisar y editar todas las respuestas y exige confirmación antes de enviarlas',async()=>{
  const idVersion='00000000-0000-4000-8000-000000000010';
  const idQuestion='00000000-0000-4000-8000-000000000011';
  const idOption='00000000-0000-4000-8000-000000000012';
  const fetcher=vi.fn()
    .mockResolvedValueOnce(Response.json({items:[{id_evaluacion_version:idVersion,id_evaluacion:'00000000-0000-4000-8000-000000000013',numero_version:1,titulo:'Ética y tecnología',descripcion:'Repaso'}]}))
    .mockResolvedValueOnce(Response.json({id_evaluacion_version:idVersion,id_evaluacion:'00000000-0000-4000-8000-000000000013',numero_version:1,titulo:'Ética y tecnología',descripcion:'Repaso',preguntas:[{id_pregunta:idQuestion,texto:'¿Qué opción es preferible?',tipo_pregunta:'OPCION_MULTIPLE',orden:1,opciones:[{id_opcion_pregunta:idOption,texto:'La opción responsable',orden:1}]}]}))
    .mockResolvedValueOnce(Response.json({id_intento:'00000000-0000-4000-8000-000000000014',estado:'FINALIZADO',puntuacion_obtenida:1,puntaje_total:1}));
  vi.stubGlobal('fetch',fetcher);
  const user=userEvent.setup();render(<EvaluationWorkspace/>);
  await user.click(await screen.findByRole('button',{name:'Responder evaluación'}));
  await user.click(screen.getByRole('button',{name:'Revisar mis respuestas'}));
  expect(screen.getByRole('alert')).toHaveTextContent('Contesta todas las preguntas');
  await user.click(screen.getByRole('radio',{name:'La opción responsable'}));
  await user.click(screen.getByRole('button',{name:'Revisar mis respuestas'}));
  expect(screen.getByText('La opción responsable')).toBeInTheDocument();
  const submit=screen.getByRole('button',{name:'Finalizar y enviar'});
  expect(submit).toBeDisabled();
  await user.click(screen.getByRole('button',{name:'Editar respuestas'}));
  expect(screen.getByRole('radio',{name:'La opción responsable'})).toBeChecked();
  await user.click(screen.getByRole('button',{name:'Revisar mis respuestas'}));
  await user.click(screen.getByRole('checkbox',{name:/Confirmo que revisé mis respuestas/}));
  await user.click(screen.getByRole('button',{name:'Finalizar y enviar'}));
  await waitFor(()=>expect(screen.getByRole('heading',{name:'Evaluación enviada'})).toBeInTheDocument());
  expect(fetcher).toHaveBeenCalledTimes(3);
  expect(JSON.parse(fetcher.mock.calls[2]![1].body as string)).toEqual({respuestas:[{id_pregunta:idQuestion,id_opcion_pregunta:idOption}]});
});
