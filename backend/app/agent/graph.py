from langgraph.graph import StateGraph, START, END
from app.agent.state import EmailAgentState
from app.agent.nodes import sanitize_input_node, triage_node
from app.agent.reply_nodes import draft_reply_node, route_safety_node
from app.agent.calendar_node import calendar_node


def build_full_agent_graph():
    """
    Constructs the end-to-end LangGraph state machine:
    Sanitize -> Triage -> Calendar Intelligence -> Draft Reply -> Safety Routing -> End
    """
    workflow = StateGraph(EmailAgentState)

    # Register Nodes
    workflow.add_node("sanitize_input", sanitize_input_node)
    workflow.add_node("triage", triage_node)
    workflow.add_node("calendar_intelligence", calendar_node)
    workflow.add_node("draft_reply", draft_reply_node)
    workflow.add_node("safety_routing", route_safety_node)

    # Define Edges
    workflow.add_edge(START, "sanitize_input")
    workflow.add_edge("sanitize_input", "triage")
    workflow.add_edge("triage", "calendar_intelligence")
    workflow.add_edge("calendar_intelligence", "draft_reply")
    workflow.add_edge("draft_reply", "safety_routing")
    workflow.add_edge("safety_routing", END)

    return workflow.compile()


# Compiled Full Decision Graph
main_agent = build_full_agent_graph()
triage_agent = main_agent
