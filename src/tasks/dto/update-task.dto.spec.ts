import 'reflect-metadata';
import { validate } from 'class-validator';
import { UpdateTaskDto } from './update-task.dto';

describe('Progresso da tarefa', () => {
  it.each([0, 45, 100])('aceita %i', async (progress) => {
    const dto = new UpdateTaskDto();
    dto.progress = progress;

    const errors = await validate(dto);
    expect(errors).toHaveLength(0);
  });

  it.each([-1, 101])('rejeita %i', async (progress) => {
    const dto = new UpdateTaskDto();
    dto.progress = progress;

    const errors = await validate(dto);
    expect(errors[0].property).toBe('progress');
  });
});
