import api from './api'

function normalizeReview(review) {
  return {
    employeeId: Number(review.employee_id),
    employeeName: review.name,
    reviewText: review.review
  }
}

export default {
  async getReviews() {
    const rows = await api.get('/reviews')
    return rows.map(normalizeReview)
  },

  async createReview(data) {
    return api.post('/reviews', {
      employee_id: Number(data.employeeId),
      name: data.employeeName,
      review: data.reviewText
    })
  }
}
