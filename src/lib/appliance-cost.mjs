export function compare({monthly,term,buy,annual,extra,rentalExtra},years){
  const months = years*12;
  const rent = Number.isFinite(monthly)&&Number.isFinite(term)&&term>0
    ? monthly*Math.min(months,term)+(rentalExtra??0) : null;
  const purchase = buy+(annual??0)*years+(extra??0);
  const complete = [rent,annual,extra,rentalExtra].every(Number.isFinite);
  return {rent,purchase,complete,delta:complete ? rent-purchase : null};
}
export function matches(model,budget,area){
  return model.buy <= budget && (!area || model.area >= area);
}
