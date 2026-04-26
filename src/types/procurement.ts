export type ProcurementStatus = 'pending' | 'approved' | 'rejected'

export type Procurement = {
  id: string
  item: string
  quantity: number
  requester: string
  status: ProcurementStatus
  createdAt: string
}

