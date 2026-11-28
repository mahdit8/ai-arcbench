export class ModuleError extends Error {
  readonly status: 400 | 404 | 409;

  constructor(status: ModuleError['status'], message: string) {
    super(message);
    this.status = status;
  }
}
