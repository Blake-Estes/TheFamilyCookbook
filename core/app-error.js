/** A problem with a message written for the family to read. */
export class AppError extends Error {
  constructor(message, code, data) {
    super(message);
    this.code = code;
    this.data = data;
  }

  /** The text to show for any problem. Unexpected ones are also logged. */
  static messageFor(err) {
    if (err instanceof AppError) return err.message;
    console.error(err);
    return 'Something went wrong. Please try again.';
  }
}
