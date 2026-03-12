/**
 * Evaluation Mongoose Model
 * Represents a performance evaluation for a board member
 */

const mongoose = require('mongoose');

const evaluationSchema = new mongoose.Schema({
  memberId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'BoardMember',
    required: [true, 'Member ID is required'],
    index: true
  },
  // Performance Criteria (0-100)
  leadership: {
    type: Number,
    required: [true, 'Leadership score is required'],
    min: [0, 'Score must be at least 0'],
    max: [100, 'Score cannot exceed 100']
  },
  communication: {
    type: Number,
    required: [true, 'Communication score is required'],
    min: [0, 'Score must be at least 0'],
    max: [100, 'Score cannot exceed 100']
  },
  strategicThinking: {
    type: Number,
    required: [true, 'Strategic thinking score is required'],
    min: [0, 'Score must be at least 0'],
    max: [100, 'Score cannot exceed 100']
  },
  decisionMaking: {
    type: Number,
    required: [true, 'Decision making score is required'],
    min: [0, 'Score must be at least 0'],
    max: [100, 'Score cannot exceed 100']
  },
  collaboration: {
    type: Number,
    required: [true, 'Collaboration score is required'],
    min: [0, 'Score must be at least 0'],
    max: [100, 'Score cannot exceed 100']
  },
  // Overall score (calculated automatically)
  overallScore: {
    type: Number,
    min: 0,
    max: 100
  },
  // Additional feedback
  comments: {
    type: String,
    trim: true,
    maxlength: [2000, 'Comments cannot exceed 2000 characters']
  },
  strengths: {
    type: String,
    trim: true,
    maxlength: [1000, 'Strengths cannot exceed 1000 characters']
  },
  improvements: {
    type: String,
    trim: true,
    maxlength: [1000, 'Improvements cannot exceed 1000 characters']
  },
  goals: {
    type: String,
    trim: true,
    maxlength: [1000, 'Goals cannot exceed 1000 characters']
  },
  // Evaluation metadata
  evaluatedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Evaluator ID is required']
  },
  evaluatorName: {
    type: String,
    required: [true, 'Evaluator name is required'],
    trim: true
  },
  evaluatedAt: {
    type: Date,
    default: Date.now
  },
  evaluationPeriod: {
    type: String,
    required: true,
    default: function() {
      const now = new Date();
      const year = now.getFullYear();
      const quarter = Math.floor((now.getMonth() + 3) / 3);
      return `Q${quarter} ${year}`;
    }
  },
  // Status
  status: {
    type: String,
    enum: ['draft', 'completed', 'reviewed', 'archived'],
    default: 'completed'
  },
  isDraft: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

// Indexes for common queries
evaluationSchema.index({ memberId: 1, createdAt: -1 });
evaluationSchema.index({ evaluatedBy: 1 });
evaluationSchema.index({ evaluationPeriod: 1 });
evaluationSchema.index({ status: 1 });
evaluationSchema.index({ isDraft: 1 });

// Pre-save middleware to calculate overall score
evaluationSchema.pre('save', function(next) {
  if (this.isModified('leadership') || this.isModified('communication') || 
      this.isModified('strategicThinking') || this.isModified('decisionMaking') || 
      this.isModified('collaboration')) {
    const scores = [this.leadership, this.communication, this.strategicThinking, 
                    this.decisionMaking, this.collaboration];
    this.overallScore = Math.round(scores.reduce((a, b) => a + b, 0) / 5);
  }
  next();
});

// Post-save middleware to update member's overall score
evaluationSchema.post('save', async function() {
  if (!this.isDraft) {
    const BoardMember = mongoose.model('BoardMember');
    const member = await BoardMember.findById(this.memberId);
    if (member) {
      await member.calculateOverallScore();
    }
  }
});

// Post-remove middleware to update member's overall score
evaluationSchema.post('remove', async function() {
  const BoardMember = mongoose.model('BoardMember');
  const member = await BoardMember.findById(this.memberId);
  if (member) {
    await member.calculateOverallScore();
  }
});

// Instance method to get performance breakdown
evaluationSchema.methods.getPerformanceBreakdown = function() {
  const getRatingLabel = (score) => {
    if (score >= 90) return 'Exceptional';
    if (score >= 80) return 'Exceeds Expectations';
    if (score >= 70) return 'Meets Expectations';
    if (score >= 60) return 'Needs Improvement';
    return 'Unsatisfactory';
  };

  return {
    leadership: {
      score: this.leadership,
      rating: getRatingLabel(this.leadership)
    },
    communication: {
      score: this.communication,
      rating: getRatingLabel(this.communication)
    },
    strategicThinking: {
      score: this.strategicThinking,
      rating: getRatingLabel(this.strategicThinking)
    },
    decisionMaking: {
      score: this.decisionMaking,
      rating: getRatingLabel(this.decisionMaking)
    },
    collaboration: {
      score: this.collaboration,
      rating: getRatingLabel(this.collaboration)
    }
  };
};

// Static method to get criteria definitions
evaluationSchema.statics.getCriteriaDefinitions = function() {
  return [
    {
      key: 'leadership',
      label: 'Leadership Skills',
      description: 'Ability to lead, inspire, and guide others towards achieving organizational goals'
    },
    {
      key: 'communication',
      label: 'Communication',
      description: 'Clear, effective, and professional communication in all interactions'
    },
    {
      key: 'strategicThinking',
      label: 'Strategic Thinking',
      description: 'Ability to develop and implement long-term vision and planning'
    },
    {
      key: 'decisionMaking',
      label: 'Decision Making',
      description: 'Quality, timeliness, and effectiveness of decisions'
    },
    {
      key: 'collaboration',
      label: 'Collaboration',
      description: 'Teamwork, cooperation, and ability to work effectively with others'
    }
  ];
};

// Static method to get evaluation statistics
evaluationSchema.statics.getStats = async function() {
  const stats = await this.aggregate([
    { $match: { isDraft: false } },
    {
      $group: {
        _id: null,
        totalEvaluations: { $sum: 1 },
        avgOverallScore: { $avg: '$overallScore' },
        avgLeadership: { $avg: '$leadership' },
        avgCommunication: { $avg: '$communication' },
        avgStrategicThinking: { $avg: '$strategicThinking' },
        avgDecisionMaking: { $avg: '$decisionMaking' },
        avgCollaboration: { $avg: '$collaboration' }
      }
    }
  ]);
  
  return stats[0] || {
    totalEvaluations: 0,
    avgOverallScore: 0,
    avgLeadership: 0,
    avgCommunication: 0,
    avgStrategicThinking: 0,
    avgDecisionMaking: 0,
    avgCollaboration: 0
  };
};

const Evaluation = mongoose.model('Evaluation', evaluationSchema);

module.exports = Evaluation;
