declare class MongooseController {
    constructor(app: any);
    db: any;
    agendaController: any;
    connect(cb: any): Promise<any>;
}
export default MongooseController;
