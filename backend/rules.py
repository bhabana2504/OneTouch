def check_fee_waiver(customer):
    if customer["annual_spend"] > 500000 and customer["tenure_years"] >= 1:
        return True, f"Approved: annual spend ₹{customer['annual_spend']:,.0f} exceeds ₹5,00,000 threshold and tenure {customer['tenure_years']}y meets minimum 1y requirement."
    reasons = []
    if customer["annual_spend"] <= 500000:
        reasons.append(f"annual spend ₹{customer['annual_spend']:,.0f} is below ₹5,00,000 threshold")
    if customer["tenure_years"] < 1:
        reasons.append(f"tenure {customer['tenure_years']}y is below 1y minimum")
    return False, "Declined: " + " and ".join(reasons) + "."

def check_credit_limit_increase(customer, requested_limit):
    if customer["utilization"] > 0.8:
        return False, "escalate", f"Utilization is {customer['utilization']*100:.0f}%, above the 80% policy threshold — requires manual underwriting review."
    if requested_limit > customer["credit_limit"] * 3:
        return False, "escalate", f"Requested limit ₹{requested_limit:,.0f} exceeds 3x current limit ₹{customer['credit_limit']:,.0f} — requires manual approval."
    return True, "approved", f"Approved: utilization {customer['utilization']*100:.0f}% is within policy and requested increase is within auto-approval range."

def check_lost_card(customer):
    if customer["card_status"] == "blocked":
        return False, "Card is already blocked — no action needed, replacement already in progress."
    return True, "Card eligible for immediate block and replacement."