import { ExerciseLibrary } from './ExerciseLibrary';

export function TechniqueModule({ technique }: { technique?: string }) {
  return (
    <>
      <div className="page-title">
        <h1>La technique</h1>
      </div>
      <ExerciseLibrary initial={technique} />
    </>
  );
}
