export type SlotType = 'VIP_LOUNGE' | 'HANGAR' | 'GATE';

export interface SlotProps {
  name: string;
  type: SlotType;
  startsAt: Date;
  endsAt: Date;
}

export class Slot {
  public readonly id: string;
  public readonly name: string;
  public readonly type: SlotType;
  public readonly startsAt: Date;
  public readonly endsAt: Date;

  private constructor(props: SlotProps, id?: string) {
    this.id = id ?? crypto.randomUUID();
    this.name = props.name;
    this.type = props.type;
    this.startsAt = props.startsAt;
    this.endsAt = props.endsAt;
  }

  static create(props: SlotProps, id?: string): Slot {
    return new Slot(props, id);
  }
}
