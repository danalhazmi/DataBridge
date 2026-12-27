export type Row=Record<string, any>;
export type Source={id:string;name:string;type:string;filename:string;rows:Row[];kind:'orders'|'customers'|'products'};
export type Mapping=Record<string,string>;
export type Rules={required:boolean;types:boolean;unique:boolean;reference:boolean};
export type Run={id:string;started_at:string;total:number;accepted:number;rejected:number;quality:number;counts:Record<string,number>;rows:Row[];issues:Row[];duration_ms:number;status:string;engine:string;};
