import {
  registerDecorator,
  ValidationOptions,
  ValidatorConstraint,
  ValidatorConstraintInterface,
} from 'class-validator';

@ValidatorConstraint({ name: 'isOdd', async: false })
export class IsOddConstraint implements ValidatorConstraintInterface {
  validate(value: any) {
    return (
      typeof value === 'number' &&
      Number.isFinite(value) &&
      Number.isInteger(value) &&
      value % 2 !== 0
    );
  }

  defaultMessage() {
    return 'Number must be an odd integer';
  }
}

export const IsOdd = (validationOptions?: ValidationOptions) => {
  return (object: object, propertyName: string) => {
    registerDecorator({
      target: object.constructor,
      propertyName: propertyName,
      options: validationOptions,
      constraints: [],
      validator: IsOddConstraint,
    });
  };
};
