export interface IItem {
    chain: string;
    currency: string;
    itemAddress: string;
    tokenId: string;
    tokenStandard: string;
    amount: number;
    name: string;
    description: string;
    urlImage: string;
}
export interface IPayment {
    loanTerm: number;
    paymentFrequency: number;
    minApr: number;
    maxApr: number;
    loanExtensionTime?: number;
}
export interface ICreateCollateral {
    userId: string;
    item: IItem;
    loanPrincipal: string;
    note?: string;
    payment?: Array<IPayment>;
}
export interface IUpdateCollateral extends ICreateCollateral {
    collateral: string;
}
export interface IDeleteCollateral {
    userId: string;
    collateral: string;
}
export interface IUpdatePublishCollateral {
    userId: string;
    collateral?: string;
    active?: boolean;
}
export interface IListCollateral {
    userId?: string;
    search?: string;
    sort?: string;
    page?: number;
    limit?: number;
}
export interface IDetailCollateral {
    userId?: string;
    collateral?: string;
}
export interface ICreateCondition {
    userId: string;
    chain: string;
    currency: string;
    minAmount: number;
    maxAmount: number;
    note?: string;
    payment: IPayment;
}
export interface IUpdateCondition {
    userId: string;
    condition: string;
    chain: string;
    currency: string;
    minAmount: number;
    maxAmount: number;
    active?: boolean;
    payment: Array<IPayment>;
}
export interface IDeleteCondition {
    userId: string;
    condition: string;
}
export interface IListConditionLender {
    userId?: string;
    minAmount?: string;
    maxAmount?: string;
    currency?: string;
    sort?: string;
    page?: number;
    limit?: number;
}
export interface IListCondition {
    userId?: string;
    minLoanAmount?: string;
    maxLoanAmount?: string;
    currency?: string;
    chain?: string;
    sort?: string;
    page?: number;
    limit?: number;
}
export interface IDetailCondition {
    userId?: string;
    condition?: string;
}
export interface ICreateAgreement {
    userId?: string;
    negotiation?: string;
    txHash?: string;
    fees?: number;
}
export interface IAcceptAgreement {
    userId: string;
    agreement: string;
    txHash: string;
}
export interface IUpdatePublishCondition {
    userId: string;
    condition?: string;
    active?: boolean;
}
export interface IPaymentNegotiation {
    loanTerm?: number;
    paymentFrequency?: number;
    apr?: number;
    loanExtensionTime?: number;
}
export interface ICreateNegotiation {
    userId?: string;
    collateral?: string;
    to?: string;
    loanPrincipal?: string;
    payment?: IPaymentNegotiation;
}
export interface IAcceptOfferNegotiation {
    userId: string;
    negotiation?: string;
}
export interface IRejectOfferNegotiation {
    userId: string;
    negotiation?: string;
}
export interface IListAgreementInprogress {
    userId?: string;
    search?: string;
    sort?: string;
    page?: number;
    limit?: number;
}
export interface IPayInterest {
    userId: string;
    agreement: string;
    isLastPayment: boolean;
    paidInstallment: number;
    txHash: string;
}
export interface IFullRepayment {
    userId: string;
    agreement: string;
    txHash: string;
}
export interface IDetailAgreement {
    userId: string;
    agreement: string;
}
export interface IListAgreement {
    userId: string;
    search?: string;
    isLoan?: boolean;
    sort?: string;
    page?: number;
    limit?: number;
}
export interface ISkipAndLimit {
    $skip?: number;
    $limit?: number;
}
export interface IPagination extends Array<ISkipAndLimit> {
}
export interface IDetailAgreementInprogress {
    userId: string;
    agreement: string;
}
export interface IForeclose {
    userId: string;
    agreement: string;
    txHash: string;
}
export interface IDetailAgreementConsideration {
    userId: string;
    agreement: string;
}
export interface IListNegotiation {
    userId?: string;
    page: number;
    limit: number;
    collateral: string;
    sort?: string;
}
export interface IListActiveCollateral {
    userId: string;
    search?: string;
    currency?: string;
    sort?: string;
    page: number;
    limit: number;
}
export interface IListCollateralNegotiation {
    userId: string;
    page: number;
    limit: number;
    sort?: string;
}
export interface IListCollaterals {
    search?: string;
    minLoanAmount?: string;
    maxLoanAmount?: string;
    currency?: string;
    chain?: string;
    sort?: string;
    page: number;
    limit: number;
}
export interface IRejectAgreement {
    userId: string;
    agreement: string;
}
export interface IListHistoryAgreement {
    userId: string;
    search?: string;
    sort?: string;
    event?: string;
    page: number;
    limit: number;
}
export interface IListHistoryPayment {
    userId: string;
    search?: string;
    sort?: string;
    event?: string;
    page: number;
    limit: number;
}
