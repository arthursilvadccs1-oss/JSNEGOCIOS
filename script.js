const header = document.querySelector(".site-header");
const menuToggle = document.querySelector(".menu-toggle");
const navPanel = document.querySelector(".nav-panel");
const navLinks = document.querySelectorAll('.nav-panel a[href^="#"]');
const revealItems = document.querySelectorAll(".reveal");
const year = document.querySelector("#year");
const financingForm = document.querySelector("#financing-form");
const propertyTypeField = document.querySelector("#property-type");
const propertyValueField = document.querySelector("#property-value");
const downPaymentField = document.querySelector("#down-payment");
const termYearsField = document.querySelector("#term-years");
const monthlyRateField = document.querySelector("#monthly-rate");
const monthlyIncomeField = document.querySelector("#monthly-income");

const financeStatus = document.querySelector("#finance-status");
const financedAmountOutput = document.querySelector("#finance-financed-amount");
const financedShareOutput = document.querySelector("#finance-financed-share");
const downPaymentOutput = document.querySelector("#finance-down-payment");
const downShareOutput = document.querySelector("#finance-down-share");
const termOutput = document.querySelector("#finance-term");
const termYearsOutput = document.querySelector("#finance-term-years");
const idealInstallmentOutput = document.querySelector("#finance-ideal-installment");
const incomeReferenceOutput = document.querySelector("#finance-income-reference");
const pricePaymentOutput = document.querySelector("#price-payment");
const priceTotalOutput = document.querySelector("#price-total");
const priceInterestOutput = document.querySelector("#price-interest");
const priceIncomeNeededOutput = document.querySelector("#price-income-needed");
const sacFirstPaymentOutput = document.querySelector("#sac-first-payment");
const sacLastPaymentOutput = document.querySelector("#sac-last-payment");
const sacTotalOutput = document.querySelector("#sac-total");
const sacInterestOutput = document.querySelector("#sac-interest");
const sacAveragePaymentOutput = document.querySelector("#sac-average-payment");
const incomeCommitmentOutput = document.querySelector("#income-commitment");
const incomeBar = document.querySelector("#income-bar");
const incomeSummary = document.querySelector("#income-summary");
const financeAdvice = document.querySelector("#finance-advice");
const financeAdviceTitle = document.querySelector("#finance-advice-title");
const financeAdviceText = document.querySelector("#finance-advice-text");
const financeWhatsapp = document.querySelector("#finance-whatsapp");

const currencyFormatter = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});
const numberFormatter = new Intl.NumberFormat("pt-BR");
const percentFormatter = new Intl.NumberFormat("pt-BR", {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});

const setHeaderState = () => {
  if (!header) return;
  header.classList.toggle("site-header--scrolled", window.scrollY > 8);
};

const closeMenu = () => {
  if (!menuToggle || !navPanel) return;
  menuToggle.setAttribute("aria-expanded", "false");
  navPanel.classList.remove("is-open");
  document.body.classList.remove("nav-open");
};

if (menuToggle && navPanel) {
  menuToggle.addEventListener("click", () => {
    const expanded = menuToggle.getAttribute("aria-expanded") === "true";
    menuToggle.setAttribute("aria-expanded", String(!expanded));
    navPanel.classList.toggle("is-open", !expanded);
    document.body.classList.toggle("nav-open", !expanded);
  });

  navLinks.forEach((link) => {
    link.addEventListener("click", closeMenu);
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 960) {
      closeMenu();
    }
  });
}

const formatCurrency = (value) =>
  currencyFormatter.format(Number.isFinite(value) ? value : 0);

const formatPercent = (value) =>
  `${percentFormatter.format(Number.isFinite(value) ? value : 0)}%`;

const formatYears = (years) =>
  `${numberFormatter.format(years)} ${years === 1 ? "ano" : "anos"}`;

const readNumber = (field) => Number.parseFloat(field?.value ?? "0") || 0;

const calculatePriceInstallment = (principal, monthlyRate, months) => {
  if (principal <= 0 || months <= 0) return 0;
  if (monthlyRate === 0) return principal / months;

  const factor = Math.pow(1 + monthlyRate, months);
  return principal * ((monthlyRate * factor) / (factor - 1));
};

const calculateAffordablePrincipal = (targetPayment, monthlyRate, months) => {
  if (targetPayment <= 0 || months <= 0) return 0;
  if (monthlyRate === 0) return targetPayment * months;

  const factor = Math.pow(1 + monthlyRate, months);
  return targetPayment * ((factor - 1) / (monthlyRate * factor));
};

const calculateSac = (principal, monthlyRate, months) => {
  if (principal <= 0 || months <= 0) {
    return {
      firstPayment: 0,
      lastPayment: 0,
      totalInterest: 0,
      totalPaid: 0,
      averagePayment: 0,
    };
  }

  const amortization = principal / months;
  const firstPayment = amortization + principal * monthlyRate;
  const lastPayment = amortization + amortization * monthlyRate;
  const totalInterest =
    monthlyRate === 0 ? 0 : monthlyRate * principal * ((months + 1) / 2);
  const totalPaid = principal + totalInterest;

  return {
    firstPayment,
    lastPayment,
    totalInterest,
    totalPaid,
    averagePayment: totalPaid / months,
  };
};

const setFinanceAdvice = (tone, title, text) => {
  if (!financeAdvice || !financeAdviceTitle || !financeAdviceText) return;

  financeAdvice.classList.remove(
    "finance-advice--success",
    "finance-advice--attention",
    "finance-advice--neutral"
  );
  financeAdvice.classList.add(`finance-advice--${tone}`);
  financeAdviceTitle.textContent = title;
  financeAdviceText.textContent = text;
};

const updateIncomeDisplay = (commitment, monthlyIncome, financedAmount) => {
  if (!incomeCommitmentOutput || !incomeBar || !incomeSummary) return;

  incomeCommitmentOutput.textContent = formatPercent(commitment);
  incomeBar.style.width = `${Math.max(0, Math.min(commitment, 100))}%`;
  incomeBar.classList.toggle("is-alert", commitment > 30);

  if (!monthlyIncome) {
    incomeSummary.textContent =
      "Informe a renda familiar para medir o comprometimento ideal da parcela.";
    return;
  }

  if (!financedAmount) {
    incomeSummary.textContent =
      "Com a entrada informada, nao sobra saldo restante para financiamento.";
    return;
  }

  incomeSummary.textContent =
    commitment <= 30
      ? "Baseado na parcela fixa do sistema PRICE. O comprometimento ficou dentro da faixa inicial de referencia."
      : "Baseado na parcela fixa do sistema PRICE. O comprometimento ficou acima da faixa inicial de 30% da renda.";
};

const updateFinanceWhatsapp = ({
  propertyType,
  propertyValue,
  entry,
  entryShare,
  financedAmount,
  termYears,
  monthlyRatePercent,
  pricePayment,
  sacFirstPayment,
}) => {
  if (!financeWhatsapp) return;

  const messageParts = [
    `Ola, fiz uma simulacao no site para ${propertyType}.`,
    `Valor do imovel: ${formatCurrency(propertyValue)}.`,
    `Entrada: ${formatCurrency(entry)} (${formatPercent(entryShare)}).`,
    `Prazo: ${formatYears(termYears)}.`,
    `Taxa estimada: ${formatPercent(monthlyRatePercent)} ao mes.`,
  ];

  if (financedAmount > 0) {
    messageParts.push(
      `Parcela Price: ${formatCurrency(pricePayment)}.`,
      `Primeira parcela SAC: ${formatCurrency(sacFirstPayment)}.`
    );
  } else {
    messageParts.push("A entrada informada cobre todo o valor do imovel.");
  }

  messageParts.push(
    "Quero falar com a JS Empreendimentos sobre as melhores opcoes."
  );

  financeWhatsapp.href = `https://wa.me/5561996416613?text=${encodeURIComponent(
    messageParts.join(" ")
  )}`;
};

const resetFinanceOutputs = (statusText, adviceTitle, adviceText) => {
  if (financeStatus) financeStatus.textContent = statusText;
  if (financedAmountOutput) financedAmountOutput.textContent = formatCurrency(0);
  if (financedShareOutput) financedShareOutput.textContent = "0,0% do imóvel";
  if (downPaymentOutput) downPaymentOutput.textContent = formatCurrency(0);
  if (downShareOutput) downShareOutput.textContent = "0,0% do imóvel";
  if (termOutput) termOutput.textContent = "0 meses";
  if (termYearsOutput) termYearsOutput.textContent = "0 anos";
  if (idealInstallmentOutput) idealInstallmentOutput.textContent = formatCurrency(0);
  if (incomeReferenceOutput) {
    incomeReferenceOutput.textContent = "30% da renda informada";
  }
  if (pricePaymentOutput) pricePaymentOutput.textContent = formatCurrency(0);
  if (priceTotalOutput) priceTotalOutput.textContent = formatCurrency(0);
  if (priceInterestOutput) priceInterestOutput.textContent = formatCurrency(0);
  if (priceIncomeNeededOutput) {
    priceIncomeNeededOutput.textContent = formatCurrency(0);
  }
  if (sacFirstPaymentOutput) {
    sacFirstPaymentOutput.textContent = formatCurrency(0);
  }
  if (sacLastPaymentOutput) sacLastPaymentOutput.textContent = formatCurrency(0);
  if (sacTotalOutput) sacTotalOutput.textContent = formatCurrency(0);
  if (sacInterestOutput) sacInterestOutput.textContent = formatCurrency(0);
  if (sacAveragePaymentOutput) {
    sacAveragePaymentOutput.textContent = formatCurrency(0);
  }
  if (financeWhatsapp) {
    financeWhatsapp.href =
      "https://wa.me/5561996416613?text=Ol%C3%A1%2C%20quero%20falar%20sobre%20financiamento.";
  }

  updateIncomeDisplay(0, 0, 0);
  setFinanceAdvice("attention", adviceTitle, adviceText);
};

const runFinancingSimulation = (event) => {
  if (event) event.preventDefault();
  if (!financingForm) return;

  const propertyType = propertyTypeField?.value || "imóvel";
  const propertyValue = readNumber(propertyValueField);
  const entry = Math.max(0, Math.min(readNumber(downPaymentField), propertyValue));
  const termYears = Math.round(readNumber(termYearsField));
  const monthlyRatePercent = Math.max(0, readNumber(monthlyRateField));
  const monthlyIncome = Math.max(0, readNumber(monthlyIncomeField));

  if (propertyValue <= 0 || termYears <= 0) {
    resetFinanceOutputs(
      "Preencha valor e prazo",
      "Dados insuficientes para calcular",
      "Informe um valor de imóvel maior que zero e um prazo válido para gerar a simulação."
    );
    return;
  }

  const termMonths = termYears * 12;
  const monthlyRate = monthlyRatePercent / 100;
  const financedAmount = Math.max(0, propertyValue - entry);
  const financedShare = propertyValue > 0 ? (financedAmount / propertyValue) * 100 : 0;
  const entryShare = propertyValue > 0 ? (entry / propertyValue) * 100 : 0;
  const idealInstallment = monthlyIncome * 0.3;

  const pricePayment = calculatePriceInstallment(
    financedAmount,
    monthlyRate,
    termMonths
  );
  const priceTotal = pricePayment * termMonths;
  const priceInterest = Math.max(0, priceTotal - financedAmount);
  const priceIncomeNeeded = pricePayment / 0.3;

  const sac = calculateSac(financedAmount, monthlyRate, termMonths);
  const incomeCommitment =
    monthlyIncome > 0 ? (pricePayment / monthlyIncome) * 100 : 0;
  const affordablePrincipal = calculateAffordablePrincipal(
    idealInstallment,
    monthlyRate,
    termMonths
  );
  const extraEntryNeeded = Math.max(0, financedAmount - affordablePrincipal);

  if (financedAmountOutput) {
    financedAmountOutput.textContent = formatCurrency(financedAmount);
  }
  if (financedShareOutput) {
    financedShareOutput.textContent = `${formatPercent(financedShare)} do imóvel`;
  }
  if (downPaymentOutput) {
    downPaymentOutput.textContent = formatCurrency(entry);
  }
  if (downShareOutput) {
    downShareOutput.textContent = `${formatPercent(entryShare)} do imóvel`;
  }
  if (termOutput) {
    termOutput.textContent = `${numberFormatter.format(termMonths)} meses`;
  }
  if (termYearsOutput) {
    termYearsOutput.textContent = formatYears(termYears);
  }
  if (idealInstallmentOutput) {
    idealInstallmentOutput.textContent = formatCurrency(idealInstallment);
  }
  if (incomeReferenceOutput) {
    incomeReferenceOutput.textContent = monthlyIncome
      ? `30% de ${formatCurrency(monthlyIncome)}`
      : "Informe a renda mensal";
  }

  if (pricePaymentOutput) pricePaymentOutput.textContent = formatCurrency(pricePayment);
  if (priceTotalOutput) priceTotalOutput.textContent = formatCurrency(priceTotal);
  if (priceInterestOutput) {
    priceInterestOutput.textContent = formatCurrency(priceInterest);
  }
  if (priceIncomeNeededOutput) {
    priceIncomeNeededOutput.textContent = formatCurrency(priceIncomeNeeded);
  }
  if (sacFirstPaymentOutput) {
    sacFirstPaymentOutput.textContent = formatCurrency(sac.firstPayment);
  }
  if (sacLastPaymentOutput) {
    sacLastPaymentOutput.textContent = formatCurrency(sac.lastPayment);
  }
  if (sacTotalOutput) sacTotalOutput.textContent = formatCurrency(sac.totalPaid);
  if (sacInterestOutput) {
    sacInterestOutput.textContent = formatCurrency(sac.totalInterest);
  }
  if (sacAveragePaymentOutput) {
    sacAveragePaymentOutput.textContent = formatCurrency(sac.averagePayment);
  }

  updateIncomeDisplay(incomeCommitment, monthlyIncome, financedAmount);

  if (financeStatus) {
    if (!financedAmount) {
      financeStatus.textContent = "Entrada cobre 100%";
    } else if (!monthlyIncome) {
      financeStatus.textContent = "Parcelas calculadas";
    } else if (pricePayment <= idealInstallment) {
      financeStatus.textContent = "Faixa de renda compatível";
    } else {
      financeStatus.textContent = "Ajuste valor, prazo ou entrada";
    }
  }

  if (!financedAmount) {
    setFinanceAdvice(
      "success",
      "Entrada suficiente para quitar o imóvel",
      "Pelos dados informados, não sobra saldo para financiar. Agora vale alinhar documentação, condições de pagamento e negociação final."
    );
  } else if (!monthlyIncome) {
    setFinanceAdvice(
      "neutral",
      "Parcelas calculadas, falta a análise de renda",
      "As parcelas já foram estimadas. Ao informar a renda familiar, o sistema mostra o comprometimento mensal e indica a faixa ideal de esforço."
    );
  } else if (pricePayment <= idealInstallment && sac.firstPayment <= idealInstallment) {
    setFinanceAdvice(
      "success",
      "Cenário inicial confortável",
      "Pela renda informada, tanto PRICE quanto SAC cabem na faixa inicial de referência. O SAC tende a pagar menos juros totais e o PRICE oferece parcela fixa."
    );
  } else if (pricePayment <= idealInstallment) {
    setFinanceAdvice(
      "neutral",
      "PRICE aparece como o cenário mais leve",
      "A parcela fixa do PRICE cabe melhor na renda informada. Já a primeira parcela do SAC exige mais fôlego financeiro no começo da operação."
    );
  } else {
    setFinanceAdvice(
      "attention",
      "Cenário acima da faixa ideal de renda",
      `Para aproximar a parcela do limite inicial, vale considerar cerca de ${formatCurrency(
        extraEntryNeeded
      )} a mais de entrada, aumentar o prazo ou buscar um imóvel em faixa menor.`
    );
  }

  updateFinanceWhatsapp({
    propertyType,
    propertyValue,
    entry,
    entryShare,
    financedAmount,
    termYears,
    monthlyRatePercent,
    pricePayment,
    sacFirstPayment: sac.firstPayment,
  });
};

if (revealItems.length) {
  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    },
    {
      threshold: 0.16,
      rootMargin: "0px 0px -40px 0px",
    }
  );

  revealItems.forEach((item) => revealObserver.observe(item));
}

if (year) {
  year.textContent = new Date().getFullYear();
}

if (financingForm) {
  financingForm.addEventListener("submit", runFinancingSimulation);
  financingForm.addEventListener("input", runFinancingSimulation);
  financingForm.addEventListener("reset", () => {
    window.setTimeout(runFinancingSimulation, 0);
  });

  runFinancingSimulation();
}

setHeaderState();
window.addEventListener("scroll", setHeaderState, { passive: true });
