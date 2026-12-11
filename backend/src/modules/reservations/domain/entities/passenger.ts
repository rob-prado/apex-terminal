export interface PassengerProps {
  name: string;
  email: string;
  vipTier?: string;
}

export class Passenger {
  public readonly id: string;
  public readonly name: string;
  public readonly email: string;
  public readonly vipTier?: string;

  private constructor(props: PassengerProps, id?: string) {
    this.id = id ?? crypto.randomUUID();
    this.name = props.name;
    this.email = props.email;
    this.vipTier = props.vipTier;
  }

  static create(props: PassengerProps, id?: string): Passenger {
    return new Passenger(props, id);
  }
}
