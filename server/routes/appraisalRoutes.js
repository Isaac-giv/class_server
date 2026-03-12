/**
 * Appraisal Routes
 * Handles board member and evaluation API endpoints with MongoDB
 */

const express = require('express');
const router = express.Router();

const BoardMember = require('../model/BoardMember');
const Evaluation = require('../model/Evaluation');
const { verifyToken, requireAdmin } = require('../middleware/auth');

// ==================== BOARD MEMBER ROUTES ====================

/**
 * @route   GET /api/appraisal/members
 * @desc    Get all board members
 * @access  Private
 */
router.get('/members', verifyToken, async (req, res) => {
  try {
    const { status, department, search } = req.query;
    
    // Build query
    const query = { isActive: true };
    
    if (status) {
      query.status = status;
    }
    
    if (department) {
      query.department = department;
    }
    
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { position: { $regex: search, $options: 'i' } }
      ];
    }

    const members = await BoardMember.find(query).sort({ name: 1 });

    res.json({
      success: true,
      count: members.length,
      data: members
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching board members',
      error: error.message
    });
  }
});

/**
 * @route   GET /api/appraisal/members/:id
 * @desc    Get single board member by ID
 * @access  Private
 */
router.get('/members/:id', verifyToken, async (req, res) => {
  try {
    const member = await BoardMember.findById(req.params.id);
    
    if (!member) {
      return res.status(404).json({
        success: false,
        message: 'Board member not found'
      });
    }

    // Get member's evaluations
    const evaluations = await Evaluation.find({ 
      memberId: req.params.id,
      isDraft: false 
    }).sort({ createdAt: -1 });

    res.json({
      success: true,
      data: {
        ...member.toJSON(),
        evaluations
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching board member',
      error: error.message
    });
  }
});

/**
 * @route   POST /api/appraisal/members
 * @desc    Create a new board member
 * @access  Private (Admin only)
 */
router.post('/members', verifyToken, requireAdmin, async (req, res) => {
  try {
    const { name, email, position, department, bio, phone } = req.body;

    // Check if email already exists
    const existingMember = await BoardMember.findOne({ email: email.toLowerCase() });
    if (existingMember) {
      return res.status(400).json({
        success: false,
        message: 'Board member with this email already exists'
      });
    }

    // Create new member
    const member = new BoardMember({
      name,
      email,
      position,
      department,
      bio,
      phone
    });

    await member.save();

    res.status(201).json({
      success: true,
      message: 'Board member created successfully',
      data: member
    });
  } catch (error) {
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: messages
      });
    }
    
    res.status(500).json({
      success: false,
      message: 'Error creating board member',
      error: error.message
    });
  }
});

/**
 * @route   PUT /api/appraisal/members/:id
 * @desc    Update a board member
 * @access  Private (Admin only)
 */
router.put('/members/:id', verifyToken, requireAdmin, async (req, res) => {
  try {
    const member = await BoardMember.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    
    if (!member) {
      return res.status(404).json({
        success: false,
        message: 'Board member not found'
      });
    }

    res.json({
      success: true,
      message: 'Board member updated successfully',
      data: member
    });
  } catch (error) {
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: messages
      });
    }
    
    res.status(500).json({
      success: false,
      message: 'Error updating board member',
      error: error.message
    });
  }
});

/**
 * @route   DELETE /api/appraisal/members/:id
 * @desc    Delete (deactivate) a board member
 * @access  Private (Admin only)
 */
router.delete('/members/:id', verifyToken, requireAdmin, async (req, res) => {
  try {
    const member = await BoardMember.findByIdAndUpdate(
      req.params.id,
      { isActive: false, status: 'inactive' },
      { new: true }
    );
    
    if (!member) {
      return res.status(404).json({
        success: false,
        message: 'Board member not found'
      });
    }

    res.json({
      success: true,
      message: 'Board member deactivated successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error deactivating board member',
      error: error.message
    });
  }
});

// ==================== EVALUATION ROUTES ====================

/**
 * @route   GET /api/appraisal/evaluations
 * @desc    Get all evaluations
 * @access  Private
 */
router.get('/evaluations', verifyToken, async (req, res) => {
  try {
    const { memberId, period, evaluatorId } = req.query;
    
    const query = {};
    
    if (memberId) {
      query.memberId = memberId;
    }
    
    if (period) {
      query.evaluationPeriod = period;
    }
    
    if (evaluatorId) {
      query.evaluatedBy = evaluatorId;
    }

    const evaluations = await Evaluation.find(query)
      .populate('memberId', 'name position department')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: evaluations.length,
      data: evaluations
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching evaluations',
      error: error.message
    });
  }
});

/**
 * @route   GET /api/appraisal/evaluations/:id
 * @desc    Get single evaluation by ID
 * @access  Private
 */
router.get('/evaluations/:id', verifyToken, async (req, res) => {
  try {
    const evaluation = await Evaluation.findById(req.params.id)
      .populate('memberId', 'name position department email');
    
    if (!evaluation) {
      return res.status(404).json({
        success: false,
        message: 'Evaluation not found'
      });
    }

    res.json({
      success: true,
      data: evaluation
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching evaluation',
      error: error.message
    });
  }
});

/**
 * @route   POST /api/appraisal/evaluations
 * @desc    Create a new evaluation
 * @access  Private
 */
router.post('/evaluations', verifyToken, async (req, res) => {
  try {
    const {
      memberId,
      leadership,
      communication,
      strategicThinking,
      decisionMaking,
      collaboration,
      comments,
      strengths,
      improvements,
      goals,
      isDraft
    } = req.body;

    // Check if member exists
    const member = await BoardMember.findById(memberId);
    if (!member) {
      return res.status(404).json({
        success: false,
        message: 'Board member not found'
      });
    }

    // Create new evaluation
    const evaluation = new Evaluation({
      memberId,
      leadership,
      communication,
      strategicThinking,
      decisionMaking,
      collaboration,
      comments,
      strengths,
      improvements,
      goals,
      evaluatedBy: req.user.id,
      evaluatorName: req.user.name || req.user.email,
      isDraft: isDraft || false,
      status: isDraft ? 'draft' : 'completed'
    });

    await evaluation.save();

    res.status(201).json({
      success: true,
      message: isDraft ? 'Draft saved successfully' : 'Evaluation submitted successfully',
      data: evaluation
    });
  } catch (error) {
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: messages
      });
    }
    
    res.status(500).json({
      success: false,
      message: 'Error creating evaluation',
      error: error.message
    });
  }
});

/**
 * @route   PUT /api/appraisal/evaluations/:id
 * @desc    Update an evaluation
 * @access  Private
 */
router.put('/evaluations/:id', verifyToken, async (req, res) => {
  try {
    const evaluation = await Evaluation.findById(req.params.id);
    
    if (!evaluation) {
      return res.status(404).json({
        success: false,
        message: 'Evaluation not found'
      });
    }

    // Only allow updating drafts or if user is the evaluator
    if (!evaluation.isDraft && evaluation.evaluatedBy.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this evaluation'
      });
    }

    // Don't allow updating non-draft evaluations
    if (!evaluation.isDraft) {
      return res.status(400).json({
        success: false,
        message: 'Cannot update completed evaluations'
      });
    }

    const updatedEval = await Evaluation.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    res.json({
      success: true,
      message: 'Evaluation updated successfully',
      data: updatedEval
    });
  } catch (error) {
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: messages
      });
    }
    
    res.status(500).json({
      success: false,
      message: 'Error updating evaluation',
      error: error.message
    });
  }
});

/**
 * @route   DELETE /api/appraisal/evaluations/:id
 * @desc    Delete an evaluation
 * @access  Private (Admin only)
 */
router.delete('/evaluations/:id', verifyToken, requireAdmin, async (req, res) => {
  try {
    const evaluation = await Evaluation.findById(req.params.id);
    
    if (!evaluation) {
      return res.status(404).json({
        success: false,
        message: 'Evaluation not found'
      });
    }

    await evaluation.deleteOne();

    res.json({
      success: true,
      message: 'Evaluation deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error deleting evaluation',
      error: error.message
    });
  }
});

// ==================== STATS ROUTES ====================

/**
 * @route   GET /api/appraisal/stats
 * @desc    Get appraisal statistics
 * @access  Private
 */
router.get('/stats', verifyToken, async (req, res) => {
  try {
    const memberStats = await BoardMember.getStats();
    const departmentStats = await BoardMember.getDepartmentStats();
    const evalStats = await Evaluation.getStats();

    res.json({
      success: true,
      data: {
        members: {
          total: memberStats.total,
          evaluated: memberStats.evaluated,
          pending: memberStats.total - memberStats.evaluated,
          active: memberStats.active
        },
        evaluations: {
          total: evalStats.totalEvaluations,
          averageScore: Math.round(evalStats.avgOverallScore || 0),
          criteriaAverages: {
            leadership: Math.round(evalStats.avgLeadership || 0),
            communication: Math.round(evalStats.avgCommunication || 0),
            strategicThinking: Math.round(evalStats.avgStrategicThinking || 0),
            decisionMaking: Math.round(evalStats.avgDecisionMaking || 0),
            collaboration: Math.round(evalStats.avgCollaboration || 0)
          }
        },
        completionRate: memberStats.total > 0 
          ? Math.round((memberStats.evaluated / memberStats.total) * 100) 
          : 0,
        departmentBreakdown: departmentStats.reduce((acc, dept) => {
          acc[dept._id] = {
            count: dept.count,
            evaluated: dept.evaluated,
            avgScore: Math.round(dept.avgScore || 0)
          };
          return acc;
        }, {})
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching statistics',
      error: error.message
    });
  }
});

/**
 * @route   GET /api/appraisal/criteria
 * @desc    Get evaluation criteria definitions
 * @access  Private
 */
router.get('/criteria', verifyToken, async (req, res) => {
  try {
    res.json({
      success: true,
      data: Evaluation.getCriteriaDefinitions()
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching criteria',
      error: error.message
    });
  }
});

module.exports = router;
