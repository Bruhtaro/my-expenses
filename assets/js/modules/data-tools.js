(function(){
"use strict";
var KEYS=["fin_tx_v1","fin_budgets_v1","fin_cat_overrides_v1","fin_cats_v1","fin_debts_v1","fin_dict_v1","fin_family_active_v1","fin_family_v1","fin_goals_v1","fin_recurring_v1","fin_templates_v1","fin_ui_manual_theme","fin_ui_v1","fin_wallet_adj_v1","fin_assistant_mode_v1"];
window.resetMyExpensesData=async function(){
 var ask=window.showAppDialog||function(o){return Promise.resolve(o.confirm?window.confirm(o.message):(window.alert(o.message),true));};
 var ok1=await ask({title:"Удаление данных",message:"Удалить все данные «Мои расходы» на этом устройстве? Это действие нельзя отменить.",confirm:true,okText:"Удалить"});
 if(!ok1)return;
 var ok2=await ask({title:"Подтверждение",message:"Вы сохранили JSON-резервную копию? Нажмите ОК для окончательного удаления.",confirm:true,okText:"ОК"});
 if(!ok2)return;
 KEYS.forEach(function(k){try{localStorage.removeItem(k)}catch(e){}});
 await ask({title:"Готово",message:"Данные приложения удалены. Страница будет перезапущена."});
 location.reload();
};
})();
